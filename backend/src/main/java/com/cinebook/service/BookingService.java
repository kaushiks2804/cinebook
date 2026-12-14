package com.cinebook.service;

import com.cinebook.dto.booking.BookingResponse;
import com.cinebook.dto.booking.CreateBookingRequest;
import com.cinebook.dto.payment.PaymentRequest;
import com.cinebook.dto.payment.PaymentResponse;
import com.cinebook.entity.*;
import com.cinebook.entity.enums.*;
import com.cinebook.exception.BadRequestException;
import com.cinebook.exception.ConflictException;
import com.cinebook.exception.ForbiddenException;
import com.cinebook.exception.ResourceNotFoundException;
import com.cinebook.mapper.CinebookMapper;
import com.cinebook.repository.*;
import com.cinebook.service.payment.PaymentGateway;
import com.cinebook.service.payment.PaymentGatewayResult;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final ShowRepository showRepository;
    private final SeatRepository seatRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;
    private final CancellationRepository cancellationRepository;
    private final PaymentGateway paymentGateway;
    private final QrCodeService qrCodeService;
    private final CinebookMapper mapper;

    private final int maxSeatsPerTransaction;
    private final int holdDurationMinutes;
    private final BigDecimal convenienceFeePerTicket;
    private final int cancellationCutoffMinutes;
    private final int cancellationRefundPercentage;

    public BookingService(
            BookingRepository bookingRepository,
            BookingSeatRepository bookingSeatRepository,
            ShowRepository showRepository,
            SeatRepository seatRepository,
            UserRepository userRepository,
            PaymentRepository paymentRepository,
            CancellationRepository cancellationRepository,
            PaymentGateway paymentGateway,
            QrCodeService qrCodeService,
            CinebookMapper mapper,
            @Value("${app.booking.max-seats-per-transaction:8}") int maxSeatsPerTransaction,
            @Value("${app.booking.hold-duration-minutes:10}") int holdDurationMinutes,
            @Value("${app.booking.convenience-fee-per-ticket:35.00}") BigDecimal convenienceFeePerTicket,
            @Value("${app.booking.cancellation-cutoff-minutes:120}") int cancellationCutoffMinutes,
            @Value("${app.booking.cancellation-refund-percentage:85}") int cancellationRefundPercentage
    ) {
        this.bookingRepository = bookingRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.showRepository = showRepository;
        this.seatRepository = seatRepository;
        this.userRepository = userRepository;
        this.paymentRepository = paymentRepository;
        this.cancellationRepository = cancellationRepository;
        this.paymentGateway = paymentGateway;
        this.qrCodeService = qrCodeService;
        this.mapper = mapper;
        this.maxSeatsPerTransaction = maxSeatsPerTransaction;
        this.holdDurationMinutes = holdDurationMinutes;
        this.convenienceFeePerTicket = convenienceFeePerTicket;
        this.cancellationCutoffMinutes = cancellationCutoffMinutes;
        this.cancellationRefundPercentage = cancellationRefundPercentage;
    }

    @Transactional
    public BookingResponse createBooking(Long userId, CreateBookingRequest request) {
        if (request.getSeatIds() == null || request.getSeatIds().isEmpty()) {
            throw new BadRequestException("At least one seat must be selected.");
        }
        if (request.getSeatIds().size() > maxSeatsPerTransaction) {
            throw new BadRequestException("Maximum " + maxSeatsPerTransaction + " seats allowed per booking.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Show show = showRepository.findById(request.getShowId())
                .orElseThrow(() -> new ResourceNotFoundException("Show not found with ID: " + request.getShowId()));

        if (show.getStatus() != ShowStatus.SCHEDULED) {
            throw new BadRequestException("This show is not open for booking.");
        }

        LocalDateTime showDateTime = LocalDateTime.of(show.getShowDate(), show.getStartTime());
        if (showDateTime.isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Cannot book seats for a show that has already started.");
        }

        // Deterministic locking order on Seat rows prevents deadlocks under concurrent bookings
        List<Long> sortedSeatIds = request.getSeatIds().stream().distinct().sorted().toList();
        List<Seat> lockedSeats = seatRepository.findAllByIdInAndScreenIdForUpdate(sortedSeatIds, show.getScreen().getId());

        if (lockedSeats.size() != sortedSeatIds.size()) {
            throw new BadRequestException("One or more selected seats do not belong to this screen or are unavailable.");
        }

        LocalDateTime now = LocalDateTime.now();
        List<BookingSeat> existingSeats = bookingSeatRepository.findActiveConflicts(
                show.getId(),
                sortedSeatIds,
                List.of(BookingSeatStatus.HELD, BookingSeatStatus.BOOKED)
        );

        List<String> unavailableCodes = new ArrayList<>();
        for (BookingSeat bs : existingSeats) {
            if (bs.getSeatStatus() == BookingSeatStatus.HELD
                    && bs.getBooking().getExpiresAt() != null
                    && bs.getBooking().getExpiresAt().isBefore(now)) {
                expireBookingInternal(bs.getBooking());
            } else {
                unavailableCodes.add(bs.getSeat().getSeatCode());
            }
        }
        bookingSeatRepository.flush();

        if (!unavailableCodes.isEmpty()) {
            throw new ConflictException("Selected seats are no longer available: " + String.join(", ", unavailableCodes));
        }

        BigDecimal ticketSubtotal = BigDecimal.ZERO;
        for (Seat seat : lockedSeats) {
            ticketSubtotal = ticketSubtotal.add(show.getPriceForCategory(seat.getCategory()));
        }
        BigDecimal convenienceFee = convenienceFeePerTicket.multiply(BigDecimal.valueOf(lockedSeats.size()));
        BigDecimal totalAmount = ticketSubtotal.add(convenienceFee);

        Booking booking = new Booking();
        booking.setBookingReference(generateBookingReference());
        booking.setUser(user);
        booking.setShow(show);
        booking.setStatus(BookingStatus.PENDING_PAYMENT);
        booking.setTicketSubtotal(ticketSubtotal);
        booking.setConvenienceFee(convenienceFee);
        booking.setTotalAmount(totalAmount);
        booking.setExpiresAt(now.plusMinutes(holdDurationMinutes));

        Booking savedBooking = bookingRepository.save(booking);

        List<BookingSeat> createdSeats = new ArrayList<>();
        for (Seat seat : lockedSeats) {
            BookingSeat bs = new BookingSeat();
            bs.setBooking(savedBooking);
            bs.setShow(show);
            bs.setSeat(seat);
            bs.setPriceAtBooking(show.getPriceForCategory(seat.getCategory()));
            bs.setSeatStatus(BookingSeatStatus.HELD);
            createdSeats.add(bs);
        }
        bookingSeatRepository.saveAll(createdSeats);

        return toBookingResponseWithQr(savedBooking, createdSeats);
    }

    @Transactional
    public PaymentResponse processPayment(Long userId, PaymentRequest request) {
        Booking booking = bookingRepository.findByIdWithDetails(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + request.getBookingId()));

        if (!booking.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You are not authorized to pay for this booking.");
        }

        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            throw new ConflictException("This booking is already confirmed.");
        }
        if (booking.getStatus() != BookingStatus.PENDING_PAYMENT) {
            throw new BadRequestException("Booking is in status " + booking.getStatus() + " and cannot be paid.");
        }

        LocalDateTime now = LocalDateTime.now();
        if (booking.getExpiresAt() != null && booking.getExpiresAt().isBefore(now)) {
            expireBookingInternal(booking);
            throw new BadRequestException("Your seat hold has expired. Please select seats again.");
        }

        PaymentGatewayResult gatewayResult = paymentGateway.processPayment(
                booking.getBookingReference(),
                booking.getTotalAmount(),
                request.getPaymentMethod(),
                request.getPaymentIdentifier(),
                request.isSimulateFailure()
        );

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setTransactionReference(gatewayResult.getTransactionReference());
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setMaskedAccount(gatewayResult.getMaskedAccount());
        payment.setAmount(booking.getTotalAmount());
        payment.setGatewayMessage(gatewayResult.getGatewayMessage());

        List<BookingSeat> bookingSeats = bookingSeatRepository.findByBookingId(booking.getId());

        if (gatewayResult.isSuccess()) {
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setPaidAt(now);

            booking.setStatus(BookingStatus.CONFIRMED);
            booking.setBookedAt(now);
            booking.setExpiresAt(null);
            booking.setQrPayload(buildQrPayload(booking, bookingSeats));

            for (BookingSeat bs : bookingSeats) {
                bs.setSeatStatus(BookingSeatStatus.BOOKED);
            }
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            booking.setStatus(BookingStatus.FAILED);

            for (BookingSeat bs : bookingSeats) {
                bs.setSeatStatus(BookingSeatStatus.RELEASED);
            }
        }

        bookingSeatRepository.saveAll(bookingSeats);
        bookingRepository.save(booking);
        Payment savedPayment = paymentRepository.save(payment);
        return mapper.toPaymentResponse(savedPayment);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(Long userId) {
        return bookingRepository.findByUserIdWithDetails(userId).stream()
                .map(b -> toBookingResponseWithQr(b, bookingSeatRepository.findByBookingId(b.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long bookingId, Long requesterId, boolean isAdmin) {
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));
        if (!isAdmin && !booking.getUser().getId().equals(requesterId)) {
            throw new ForbiddenException("You do not have permission to view this booking.");
        }
        List<BookingSeat> seats = bookingSeatRepository.findByBookingId(bookingId);
        return toBookingResponseWithQr(booking, seats);
    }

    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(Long paymentId, Long requesterId, boolean isAdmin) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + paymentId));
        if (!isAdmin && !payment.getBooking().getUser().getId().equals(requesterId)) {
            throw new ForbiddenException("You do not have permission to view this payment.");
        }
        return mapper.toPaymentResponse(payment);
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, Long requesterId, boolean isAdmin, String reason) {
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));
        User actor = userRepository.findById(requesterId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (!isAdmin && !booking.getUser().getId().equals(requesterId)) {
            throw new ForbiddenException("You do not have permission to cancel this booking.");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("This booking is already cancelled.");
        }
        if (booking.getStatus() != BookingStatus.CONFIRMED && booking.getStatus() != BookingStatus.PENDING_PAYMENT) {
            throw new BadRequestException("Only confirmed or pending bookings can be cancelled.");
        }

        if (!isAdmin && booking.getStatus() == BookingStatus.CONFIRMED && !isCancellable(booking)) {
            throw new BadRequestException("Cancellations are allowed up to " + (cancellationCutoffMinutes / 60) + " hours before showtime.");
        }

        List<BookingSeat> seats = bookingSeatRepository.findByBookingId(booking.getId());
        for (BookingSeat bs : seats) {
            bs.setSeatStatus(BookingSeatStatus.RELEASED);
        }
        bookingSeatRepository.saveAll(seats);

        boolean wasConfirmed = booking.getStatus() == BookingStatus.CONFIRMED;
        booking.setStatus(BookingStatus.CANCELLED);
        booking.setExpiresAt(null);
        bookingRepository.save(booking);

        BigDecimal refundAmount = BigDecimal.ZERO;
        RefundStatus refundStatus = RefundStatus.NOT_APPLICABLE;

        if (wasConfirmed && booking.getPayment() != null && booking.getPayment().getStatus() == PaymentStatus.SUCCESS) {
            refundAmount = booking.getTicketSubtotal()
                    .multiply(BigDecimal.valueOf(cancellationRefundPercentage))
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            refundStatus = RefundStatus.PROCESSED;
            booking.getPayment().setStatus(PaymentStatus.REFUNDED);
            paymentRepository.save(booking.getPayment());
        }

        Cancellation cancellation = new Cancellation();
        cancellation.setBooking(booking);
        cancellation.setCancelledBy(actor);
        cancellation.setReason(reason);
        cancellation.setRefundAmount(refundAmount);
        cancellation.setRefundStatus(refundStatus);
        cancellationRepository.save(cancellation);
        booking.setCancellation(cancellation);

        return toBookingResponseWithQr(booking, seats);
    }

    @Scheduled(fixedDelay = 30000)
    @Transactional
    public void releaseExpiredSeatHolds() {
        List<Booking> expired = bookingRepository.findExpiredPendingBookings(LocalDateTime.now());
        for (Booking booking : expired) {
            expireBookingInternal(booking);
        }
    }

    private void expireBookingInternal(Booking booking) {
        booking.setStatus(BookingStatus.EXPIRED);
        bookingRepository.save(booking);
        List<BookingSeat> seats = bookingSeatRepository.findByBookingId(booking.getId());
        for (BookingSeat bs : seats) {
            if (bs.getSeatStatus() == BookingSeatStatus.HELD) {
                bs.setSeatStatus(BookingSeatStatus.RELEASED);
            }
        }
        bookingSeatRepository.saveAll(seats);
    }

    private BookingResponse toBookingResponseWithQr(Booking booking, List<BookingSeat> seats) {
        String qrBase64 = booking.getStatus() == BookingStatus.CONFIRMED
                ? qrCodeService.generateQrBase64(booking.getQrPayload())
                : null;
        return mapper.toBookingResponse(booking, seats, qrBase64, isCancellable(booking));
    }

    private boolean isCancellable(Booking booking) {
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            return false;
        }
        LocalDateTime showStart = LocalDateTime.of(booking.getShow().getShowDate(), booking.getShow().getStartTime());
        return LocalDateTime.now().plusMinutes(cancellationCutoffMinutes).isBefore(showStart);
    }

    private String generateBookingReference() {
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randPart = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "CB-" + datePart + "-" + randPart;
    }

    private String buildQrPayload(Booking booking, List<BookingSeat> seats) {
        String seatCodes = seats.stream().map(bs -> bs.getSeat().getSeatCode()).sorted().reduce((a, b) -> a + "," + b).orElse("");
        return String.format("CINEBOOK|%s|%s|%s|%s|%s",
                booking.getBookingReference(),
                booking.getShow().getMovie().getTitle(),
                booking.getShow().getShowDate(),
                booking.getShow().getStartTime(),
                seatCodes);
    }
}
