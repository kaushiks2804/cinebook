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
import com.cinebook.mapper.CinebookMapper;
import com.cinebook.repository.*;
import com.cinebook.service.payment.SimulatedPaymentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock private BookingRepository bookingRepository;
    @Mock private BookingSeatRepository bookingSeatRepository;
    @Mock private ShowRepository showRepository;
    @Mock private SeatRepository seatRepository;
    @Mock private UserRepository userRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private CancellationRepository cancellationRepository;

    private BookingService bookingService;
    private User user;
    private Show show;
    private Seat seatA1;
    private Seat seatD1;

    @BeforeEach
    void setUp() {
        bookingService = new BookingService(
                bookingRepository,
                bookingSeatRepository,
                showRepository,
                seatRepository,
                userRepository,
                paymentRepository,
                cancellationRepository,
                new SimulatedPaymentService(),
                new QrCodeService(),
                new CinebookMapper(),
                8,
                10,
                new BigDecimal("35.00"),
                120,
                85
        );

        user = new User();
        user.setId(1L);
        user.setFullName("Alex Mercer");
        user.setEmail("alex@cinebook.com");

        Theatre theatre = new Theatre();
        theatre.setId(1L);
        theatre.setName("CineBook IMAX");
        theatre.setCity("Mumbai");
        theatre.setAddress("Lower Parel");

        Screen screen = new Screen();
        screen.setId(10L);
        screen.setName("Screen 1");
        screen.setScreenType("IMAX");
        screen.setTheatre(theatre);

        Movie movie = new Movie();
        movie.setId(5L);
        movie.setTitle("Eclipse of Solaris");
        movie.setLanguage("English");
        movie.setDurationMinutes(150);
        movie.setPosterUrl("poster.jpg");

        show = new Show();
        show.setId(100L);
        show.setMovie(movie);
        show.setScreen(screen);
        show.setShowDate(LocalDate.now().plusDays(2));
        show.setStartTime(LocalTime.of(19, 0));
        show.setEndTime(LocalTime.of(21, 50));
        show.setSilverPrice(new BigDecimal("250.00"));
        show.setGoldPrice(new BigDecimal("400.00"));
        show.setPlatinumPrice(new BigDecimal("600.00"));
        show.setStatus(ShowStatus.SCHEDULED);

        seatA1 = new Seat();
        seatA1.setId(11L);
        seatA1.setScreen(screen);
        seatA1.setRowLabel("A");
        seatA1.setSeatNumber(1);
        seatA1.setSeatCode("A1");
        seatA1.setCategory(SeatCategory.SILVER);

        seatD1 = new Seat();
        seatD1.setId(12L);
        seatD1.setScreen(screen);
        seatD1.setRowLabel("D");
        seatD1.setSeatNumber(1);
        seatD1.setSeatCode("D1");
        seatD1.setCategory(SeatCategory.GOLD);
    }

    @Test
    void createBooking_locksSeatsAndCalculatesTotals() {
        CreateBookingRequest req = new CreateBookingRequest();
        req.setShowId(100L);
        req.setSeatIds(List.of(11L, 12L));

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(showRepository.findById(100L)).thenReturn(Optional.of(show));
        when(seatRepository.findAllByIdInAndScreenIdForUpdate(List.of(11L, 12L), 10L))
                .thenReturn(List.of(seatA1, seatD1));
        when(bookingSeatRepository.findActiveConflicts(eq(100L), eq(List.of(11L, 12L)), anyList()))
                .thenReturn(List.of());
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(500L);
            return b;
        });

        BookingResponse res = bookingService.createBooking(1L, req);

        assertEquals(BookingStatus.PENDING_PAYMENT, res.getStatus());
        assertEquals(new BigDecimal("650.00"), res.getTicketSubtotal());
        assertEquals(new BigDecimal("70.00"), res.getConvenienceFee());
        assertEquals(new BigDecimal("720.00"), res.getTotalAmount());
        assertNotNull(res.getExpiresAt());
        verify(bookingSeatRepository).saveAll(argThat(list -> ((List<?>) list).size() == 2));
    }

    @Test
    void createBooking_simultaneousAlreadyBookedSeat_throwsConflict() {
        CreateBookingRequest req = new CreateBookingRequest();
        req.setShowId(100L);
        req.setSeatIds(List.of(11L));

        Booking existingBooking = new Booking();
        existingBooking.setStatus(BookingStatus.CONFIRMED);

        BookingSeat conflict = new BookingSeat();
        conflict.setSeat(seatA1);
        conflict.setSeatStatus(BookingSeatStatus.BOOKED);
        conflict.setBooking(existingBooking);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(showRepository.findById(100L)).thenReturn(Optional.of(show));
        when(seatRepository.findAllByIdInAndScreenIdForUpdate(List.of(11L), 10L))
                .thenReturn(List.of(seatA1));
        when(bookingSeatRepository.findActiveConflicts(eq(100L), eq(List.of(11L)), anyList()))
                .thenReturn(List.of(conflict));

        assertThrows(ConflictException.class, () -> bookingService.createBooking(1L, req));
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void createBooking_exceedsMaxSeats_throwsBadRequest() {
        CreateBookingRequest req = new CreateBookingRequest();
        req.setShowId(100L);
        req.setSeatIds(List.of(1L, 2L, 3L, 4L, 5L, 6L, 7L, 8L, 9L));

        assertThrows(BadRequestException.class, () -> bookingService.createBooking(1L, req));
    }

    @Test
    void processPayment_success_confirmsBookingAndBooksSeats() {
        Booking booking = buildPendingBooking(500L, user);
        BookingSeat bs = new BookingSeat();
        bs.setBooking(booking);
        bs.setShow(show);
        bs.setSeat(seatA1);
        bs.setPriceAtBooking(new BigDecimal("250.00"));
        bs.setSeatStatus(BookingSeatStatus.HELD);

        when(bookingRepository.findByIdWithDetails(500L)).thenReturn(Optional.of(booking));
        when(bookingSeatRepository.findByBookingId(500L)).thenReturn(List.of(bs));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentRequest payReq = new PaymentRequest();
        payReq.setBookingId(500L);
        payReq.setPaymentMethod(PaymentMethod.UPI);
        payReq.setPaymentIdentifier("alex@okaxis");
        payReq.setSimulateFailure(false);

        PaymentResponse res = bookingService.processPayment(1L, payReq);

        assertEquals(PaymentStatus.SUCCESS, res.getStatus());
        assertEquals(BookingStatus.CONFIRMED, booking.getStatus());
        assertEquals(BookingSeatStatus.BOOKED, bs.getSeatStatus());
        assertNotNull(booking.getQrPayload());
    }

    @Test
    void processPayment_failure_releasesHeldSeats() {
        Booking booking = buildPendingBooking(500L, user);
        BookingSeat bs = new BookingSeat();
        bs.setBooking(booking);
        bs.setShow(show);
        bs.setSeat(seatA1);
        bs.setPriceAtBooking(new BigDecimal("250.00"));
        bs.setSeatStatus(BookingSeatStatus.HELD);

        when(bookingRepository.findByIdWithDetails(500L)).thenReturn(Optional.of(booking));
        when(bookingSeatRepository.findByBookingId(500L)).thenReturn(List.of(bs));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentRequest payReq = new PaymentRequest();
        payReq.setBookingId(500L);
        payReq.setPaymentMethod(PaymentMethod.CARD);
        payReq.setPaymentIdentifier("4532111122224444");
        payReq.setSimulateFailure(true);

        PaymentResponse res = bookingService.processPayment(1L, payReq);

        assertEquals(PaymentStatus.FAILED, res.getStatus());
        assertEquals(BookingStatus.FAILED, booking.getStatus());
        assertEquals(BookingSeatStatus.RELEASED, bs.getSeatStatus());
    }

    @Test
    void processPayment_differentUser_throwsForbidden() {
        Booking booking = buildPendingBooking(500L, user);
        when(bookingRepository.findByIdWithDetails(500L)).thenReturn(Optional.of(booking));

        PaymentRequest payReq = new PaymentRequest();
        payReq.setBookingId(500L);
        payReq.setPaymentMethod(PaymentMethod.UPI);
        payReq.setPaymentIdentifier("other@upi");

        assertThrows(ForbiddenException.class, () -> bookingService.processPayment(999L, payReq));
    }

    @Test
    void cancelBooking_confirmedBooking_releasesSeatsAndCalculates85PercentRefund() {
        Booking booking = buildPendingBooking(500L, user);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setTicketSubtotal(new BigDecimal("400.00"));
        booking.setTotalAmount(new BigDecimal("435.00"));

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setStatus(PaymentStatus.SUCCESS);
        booking.setPayment(payment);

        BookingSeat bs = new BookingSeat();
        bs.setBooking(booking);
        bs.setSeat(seatD1);
        bs.setSeatStatus(BookingSeatStatus.BOOKED);
        bs.setPriceAtBooking(new BigDecimal("400.00"));

        when(bookingRepository.findByIdWithDetails(500L)).thenReturn(Optional.of(booking));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(bookingSeatRepository.findByBookingId(500L)).thenReturn(List.of(bs));

        BookingResponse res = bookingService.cancelBooking(500L, 1L, false, "Schedule change");

        assertEquals(BookingStatus.CANCELLED, res.getStatus());
        assertEquals(BookingSeatStatus.RELEASED, bs.getSeatStatus());
        assertEquals(PaymentStatus.REFUNDED, payment.getStatus());
        assertNotNull(res.getCancellation());
        assertEquals(new BigDecimal("340.00"), res.getCancellation().getRefundAmount());
        assertEquals(RefundStatus.PROCESSED, res.getCancellation().getRefundStatus());
    }

    private Booking buildPendingBooking(Long id, User owner) {
        Booking b = new Booking();
        b.setId(id);
        b.setBookingReference("CB-TEST-001");
        b.setUser(owner);
        b.setShow(show);
        b.setStatus(BookingStatus.PENDING_PAYMENT);
        b.setTicketSubtotal(new BigDecimal("250.00"));
        b.setConvenienceFee(new BigDecimal("35.00"));
        b.setTotalAmount(new BigDecimal("285.00"));
        b.setExpiresAt(LocalDateTime.now().plusMinutes(8));
        return b;
    }
}
