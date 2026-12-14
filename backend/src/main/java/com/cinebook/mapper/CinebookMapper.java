package com.cinebook.mapper;

import com.cinebook.dto.auth.UserProfileResponse;
import com.cinebook.dto.booking.BookingResponse;
import com.cinebook.dto.booking.BookingSeatResponse;
import com.cinebook.dto.booking.CancellationResponse;
import com.cinebook.dto.movie.MovieResponse;
import com.cinebook.dto.payment.PaymentResponse;
import com.cinebook.dto.show.ShowResponse;
import com.cinebook.dto.theatre.ScreenResponse;
import com.cinebook.dto.theatre.TheatreResponse;
import com.cinebook.entity.*;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class CinebookMapper {

    public UserProfileResponse toUserProfile(User user) {
        UserProfileResponse dto = new UserProfileResponse();
        dto.setId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setEnabled(user.isEnabled());
        dto.setRoles(user.getRoles().stream()
                .map(r -> r.getName().name())
                .collect(Collectors.toSet()));
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    public MovieResponse toMovieResponse(Movie movie) {
        MovieResponse dto = new MovieResponse();
        dto.setId(movie.getId());
        dto.setTitle(movie.getTitle());
        dto.setDescription(movie.getDescription());
        dto.setDirector(movie.getDirector());
        dto.setCastMembers(movie.getCastMembers());
        dto.setLanguage(movie.getLanguage());
        dto.setDurationMinutes(movie.getDurationMinutes());
        dto.setReleaseDate(movie.getReleaseDate());
        dto.setRating(movie.getRating());
        dto.setPosterUrl(movie.getPosterUrl());
        dto.setBackdropUrl(movie.getBackdropUrl());
        dto.setTrailerUrl(movie.getTrailerUrl());
        dto.setStatus(movie.getStatus());
        dto.setFeatured(movie.isFeatured());
        dto.setGenres(movie.getGenres().stream()
                .map(Genre::getName)
                .sorted()
                .toList());
        return dto;
    }

    public ScreenResponse toScreenResponse(Screen screen) {
        ScreenResponse dto = new ScreenResponse();
        dto.setId(screen.getId());
        dto.setTheatreId(screen.getTheatre().getId());
        dto.setTheatreName(screen.getTheatre().getName());
        dto.setName(screen.getName());
        dto.setScreenType(screen.getScreenType());
        dto.setTotalSeats(screen.getTotalSeats());
        dto.setActive(screen.isActive());
        return dto;
    }

    public TheatreResponse toTheatreResponse(Theatre theatre, List<Screen> screens) {
        TheatreResponse dto = new TheatreResponse();
        dto.setId(theatre.getId());
        dto.setName(theatre.getName());
        dto.setCity(theatre.getCity());
        dto.setAddress(theatre.getAddress());
        dto.setPhone(theatre.getPhone());
        dto.setActive(theatre.isActive());
        if (screens != null) {
            dto.setScreens(screens.stream().map(this::toScreenResponse).toList());
            dto.setScreenCount(screens.size());
        } else {
            dto.setScreens(List.of());
            dto.setScreenCount(0);
        }
        return dto;
    }

    public ShowResponse toShowResponse(Show show) {
        ShowResponse dto = new ShowResponse();
        dto.setId(show.getId());
        dto.setMovieId(show.getMovie().getId());
        dto.setMovieTitle(show.getMovie().getTitle());
        dto.setMovieLanguage(show.getMovie().getLanguage());
        dto.setMovieDurationMinutes(show.getMovie().getDurationMinutes());
        dto.setMoviePosterUrl(show.getMovie().getPosterUrl());
        dto.setTheatreId(show.getScreen().getTheatre().getId());
        dto.setTheatreName(show.getScreen().getTheatre().getName());
        dto.setCity(show.getScreen().getTheatre().getCity());
        dto.setTheatreAddress(show.getScreen().getTheatre().getAddress());
        dto.setScreenId(show.getScreen().getId());
        dto.setScreenName(show.getScreen().getName());
        dto.setScreenType(show.getScreen().getScreenType());
        dto.setTotalSeats(show.getScreen().getTotalSeats());
        dto.setShowDate(show.getShowDate());
        dto.setStartTime(show.getStartTime());
        dto.setEndTime(show.getEndTime());
        dto.setSilverPrice(show.getSilverPrice());
        dto.setGoldPrice(show.getGoldPrice());
        dto.setPlatinumPrice(show.getPlatinumPrice());
        dto.setStatus(show.getStatus());
        return dto;
    }

    public PaymentResponse toPaymentResponse(Payment payment) {
        if (payment == null) {
            return null;
        }
        PaymentResponse dto = new PaymentResponse();
        dto.setId(payment.getId());
        dto.setBookingId(payment.getBooking().getId());
        dto.setBookingReference(payment.getBooking().getBookingReference());
        dto.setTransactionReference(payment.getTransactionReference());
        dto.setPaymentMethod(payment.getPaymentMethod());
        dto.setMaskedAccount(payment.getMaskedAccount());
        dto.setAmount(payment.getAmount());
        dto.setStatus(payment.getStatus());
        dto.setGatewayMessage(payment.getGatewayMessage());
        dto.setPaidAt(payment.getPaidAt());
        dto.setCreatedAt(payment.getCreatedAt());
        return dto;
    }

    public CancellationResponse toCancellationResponse(Cancellation cancellation) {
        if (cancellation == null) {
            return null;
        }
        CancellationResponse dto = new CancellationResponse();
        dto.setId(cancellation.getId());
        dto.setReason(cancellation.getReason());
        dto.setRefundAmount(cancellation.getRefundAmount());
        dto.setRefundStatus(cancellation.getRefundStatus());
        dto.setCancelledAt(cancellation.getCancelledAt());
        return dto;
    }

    public BookingResponse toBookingResponse(Booking booking, List<BookingSeat> bookingSeats, String qrBase64, boolean cancellable) {
        BookingResponse dto = new BookingResponse();
        dto.setId(booking.getId());
        dto.setBookingReference(booking.getBookingReference());
        dto.setUserId(booking.getUser().getId());
        dto.setCustomerName(booking.getUser().getFullName());
        dto.setCustomerEmail(booking.getUser().getEmail());

        Show show = booking.getShow();
        dto.setShowId(show.getId());
        dto.setMovieId(show.getMovie().getId());
        dto.setMovieTitle(show.getMovie().getTitle());
        dto.setMoviePosterUrl(show.getMovie().getPosterUrl());
        dto.setMovieLanguage(show.getMovie().getLanguage());
        dto.setMovieDurationMinutes(show.getMovie().getDurationMinutes());
        dto.setTheatreName(show.getScreen().getTheatre().getName());
        dto.setTheatreCity(show.getScreen().getTheatre().getCity());
        dto.setTheatreAddress(show.getScreen().getTheatre().getAddress());
        dto.setScreenName(show.getScreen().getName());
        dto.setScreenType(show.getScreen().getScreenType());
        dto.setShowDate(show.getShowDate());
        dto.setShowStartTime(show.getStartTime());

        dto.setStatus(booking.getStatus());
        dto.setTicketSubtotal(booking.getTicketSubtotal());
        dto.setConvenienceFee(booking.getConvenienceFee());
        dto.setTotalAmount(booking.getTotalAmount());
        dto.setExpiresAt(booking.getExpiresAt());
        dto.setQrPayload(booking.getQrPayload());
        dto.setQrCodeBase64(qrBase64);
        dto.setCancellable(cancellable);
        dto.setBookedAt(booking.getBookedAt());
        dto.setCreatedAt(booking.getCreatedAt());

        dto.setSeats(bookingSeats.stream().map(bs -> {
            BookingSeatResponse s = new BookingSeatResponse();
            s.setSeatId(bs.getSeat().getId());
            s.setSeatCode(bs.getSeat().getSeatCode());
            s.setRowLabel(bs.getSeat().getRowLabel());
            s.setSeatNumber(bs.getSeat().getSeatNumber());
            s.setCategory(bs.getSeat().getCategory());
            s.setPrice(bs.getPriceAtBooking());
            s.setSeatStatus(bs.getSeatStatus());
            return s;
        }).toList());

        dto.setPayment(toPaymentResponse(booking.getPayment()));
        dto.setCancellation(toCancellationResponse(booking.getCancellation()));
        return dto;
    }
}
