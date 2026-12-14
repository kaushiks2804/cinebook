package com.cinebook.service;

import com.cinebook.dto.admin.AdminDashboardResponse;
import com.cinebook.dto.admin.PopularMovieStat;
import com.cinebook.dto.auth.UserProfileResponse;
import com.cinebook.dto.booking.BookingResponse;
import com.cinebook.entity.Booking;
import com.cinebook.entity.User;
import com.cinebook.entity.enums.BookingStatus;
import com.cinebook.entity.enums.PaymentStatus;
import com.cinebook.exception.BadRequestException;
import com.cinebook.exception.ResourceNotFoundException;
import com.cinebook.mapper.CinebookMapper;
import com.cinebook.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final TheatreRepository theatreRepository;
    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final PaymentRepository paymentRepository;
    private final QrCodeService qrCodeService;
    private final CinebookMapper mapper;

    public AdminService(
            UserRepository userRepository,
            MovieRepository movieRepository,
            TheatreRepository theatreRepository,
            BookingRepository bookingRepository,
            BookingSeatRepository bookingSeatRepository,
            PaymentRepository paymentRepository,
            QrCodeService qrCodeService,
            CinebookMapper mapper
    ) {
        this.userRepository = userRepository;
        this.movieRepository = movieRepository;
        this.theatreRepository = theatreRepository;
        this.bookingRepository = bookingRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.paymentRepository = paymentRepository;
        this.qrCodeService = qrCodeService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {
        AdminDashboardResponse response = new AdminDashboardResponse();
        response.setTotalUsers(userRepository.count());
        response.setTotalMovies(movieRepository.count());
        response.setTotalTheatres(theatreRepository.count());
        response.setTotalBookings(bookingRepository.count());
        response.setConfirmedBookings(bookingRepository.countByStatus(BookingStatus.CONFIRMED));
        response.setCancelledBookings(bookingRepository.countByStatus(BookingStatus.CANCELLED));

        BigDecimal revenue = paymentRepository.sumAmountByStatus(PaymentStatus.SUCCESS);
        response.setTotalRevenue(revenue != null ? revenue : BigDecimal.ZERO);

        List<Booking> recent = bookingRepository.findAdminBookingsByPattern("%").stream()
                .limit(8)
                .toList();
        response.setRecentBookings(recent.stream()
                .map(b -> mapper.toBookingResponse(
                        b,
                        bookingSeatRepository.findByBookingId(b.getId()),
                        b.getStatus() == BookingStatus.CONFIRMED ? qrCodeService.generateQrBase64(b.getQrPayload()) : null,
                        false))
                .toList());

        List<PopularMovieStat> popularMovies = bookingRepository.findPopularMoviesStats().stream()
                .limit(5)
                .map(row -> new PopularMovieStat(
                        ((Number) row[0]).longValue(),
                        (String) row[1],
                        (String) row[2],
                        ((Number) row[3]).longValue(),
                        (BigDecimal) row[4]
                ))
                .toList();
        response.setPopularMovies(popularMovies);

        Map<String, Long> breakdown = new LinkedHashMap<>();
        for (BookingStatus status : BookingStatus.values()) {
            breakdown.put(status.name(), bookingRepository.countByStatus(status));
        }
        response.setBookingStatusBreakdown(breakdown);

        return response;
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAllBookings(String search, BookingStatus status) {
        String pattern = (search != null && !search.isBlank())
                ? "%" + search.trim().toLowerCase() + "%"
                : "%";
        List<Booking> bookings = status == null
                ? bookingRepository.findAdminBookingsByPattern(pattern)
                : bookingRepository.findAdminBookingsByPatternAndStatus(pattern, status);
        return bookings.stream()
                .map(b -> mapper.toBookingResponse(
                        b,
                        bookingSeatRepository.findByBookingId(b.getId()),
                        b.getStatus() == BookingStatus.CONFIRMED ? qrCodeService.generateQrBase64(b.getQrPayload()) : null,
                        b.getStatus() == BookingStatus.CONFIRMED))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserProfileResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(mapper::toUserProfile)
                .toList();
    }

    @Transactional
    public UserProfileResponse updateUserStatus(Long targetUserId, Long adminUserId, boolean enabled) {
        if (targetUserId.equals(adminUserId) && !enabled) {
            throw new BadRequestException("Administrators cannot disable their own account.");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + targetUserId));
        user.setEnabled(enabled);
        return mapper.toUserProfile(userRepository.save(user));
    }
}
