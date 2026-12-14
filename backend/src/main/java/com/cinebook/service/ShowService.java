package com.cinebook.service;

import com.cinebook.dto.show.ShowRequest;
import com.cinebook.dto.show.ShowResponse;
import com.cinebook.dto.show.ShowSeatItemResponse;
import com.cinebook.dto.show.ShowSeatMapResponse;
import com.cinebook.entity.Movie;
import com.cinebook.entity.Screen;
import com.cinebook.entity.Seat;
import com.cinebook.entity.Show;
import com.cinebook.entity.enums.ShowStatus;
import com.cinebook.exception.BadRequestException;
import com.cinebook.exception.ConflictException;
import com.cinebook.exception.ResourceNotFoundException;
import com.cinebook.mapper.CinebookMapper;
import com.cinebook.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ShowService {

    private static final int TURNOVER_BUFFER_MINUTES = 20;

    private final ShowRepository showRepository;
    private final MovieRepository movieRepository;
    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final CinebookMapper mapper;
    private final int maxSeatsPerTransaction;
    private final BigDecimal convenienceFeePerTicket;

    public ShowService(
            ShowRepository showRepository,
            MovieRepository movieRepository,
            ScreenRepository screenRepository,
            SeatRepository seatRepository,
            BookingSeatRepository bookingSeatRepository,
            CinebookMapper mapper,
            @Value("${app.booking.max-seats-per-transaction:8}") int maxSeatsPerTransaction,
            @Value("${app.booking.convenience-fee-per-ticket:35.00}") BigDecimal convenienceFeePerTicket
    ) {
        this.showRepository = showRepository;
        this.movieRepository = movieRepository;
        this.screenRepository = screenRepository;
        this.seatRepository = seatRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.mapper = mapper;
        this.maxSeatsPerTransaction = maxSeatsPerTransaction;
        this.convenienceFeePerTicket = convenienceFeePerTicket;
    }

    @Transactional(readOnly = true)
    public List<ShowResponse> getShows(Long movieId, Long theatreId, String city, LocalDate showDate) {
        Specification<Show> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("status"), ShowStatus.SCHEDULED));

            if (movieId != null) {
                predicates.add(cb.equal(root.get("movie").get("id"), movieId));
            }
            if (theatreId != null) {
                predicates.add(cb.equal(root.get("screen").get("theatre").get("id"), theatreId));
            }
            if (city != null && !city.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("screen").get("theatre").get("city")), city.trim().toLowerCase()));
            }
            if (showDate != null) {
                predicates.add(cb.equal(root.get("showDate"), showDate));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = Sort.by(Sort.Direction.ASC, "showDate").and(Sort.by(Sort.Direction.ASC, "startTime"));
        return showRepository.findAll(spec, sort)
                .stream()
                .map(mapper::toShowResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ShowResponse> getAllShowsForAdmin() {
        return showRepository.findAllWithDetails().stream()
                .map(mapper::toShowResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ShowSeatMapResponse getShowSeatMap(Long showId) {
        Show show = showRepository.findById(showId)
                .orElseThrow(() -> new ResourceNotFoundException("Show not found with ID: " + showId));

        List<Seat> screenSeats = seatRepository.findByScreenIdAndActiveTrueOrderByRowLabelAscSeatNumberAsc(show.getScreen().getId());
        Set<Long> occupiedSeatIds = new HashSet<>(bookingSeatRepository.findOccupiedSeatIdsByShowId(showId, LocalDateTime.now()));

        List<ShowSeatItemResponse> seatItems = screenSeats.stream().map(seat -> {
            ShowSeatItemResponse item = new ShowSeatItemResponse();
            item.setId(seat.getId());
            item.setRowLabel(seat.getRowLabel());
            item.setSeatNumber(seat.getSeatNumber());
            item.setSeatCode(seat.getSeatCode());
            item.setCategory(seat.getCategory());
            item.setPrice(show.getPriceForCategory(seat.getCategory()));
            item.setAvailable(!occupiedSeatIds.contains(seat.getId()));
            return item;
        }).toList();

        ShowSeatMapResponse response = new ShowSeatMapResponse();
        response.setShow(mapper.toShowResponse(show));
        response.setMaxSeatsPerTransaction(maxSeatsPerTransaction);
        response.setConvenienceFeePerTicket(convenienceFeePerTicket);
        response.setSeats(seatItems);
        return response;
    }

    @Transactional
    public ShowResponse createShow(ShowRequest request) {
        Movie movie = movieRepository.findById(request.getMovieId())
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with ID: " + request.getMovieId()));
        Screen screen = screenRepository.findById(request.getScreenId())
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with ID: " + request.getScreenId()));

        if (request.getShowDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Show date cannot be in the past.");
        }

        LocalTime endTime = request.getStartTime().plusMinutes(movie.getDurationMinutes() + TURNOVER_BUFFER_MINUTES);
        if (!endTime.isAfter(request.getStartTime())) {
            throw new BadRequestException("Show extends past midnight; please choose an earlier start time.");
        }

        List<Show> conflicts = showRepository.findOverlappingShows(
                screen.getId(), request.getShowDate(), request.getStartTime(), endTime, null
        );
        if (!conflicts.isEmpty()) {
            throw new ConflictException("Selected screen already has an overlapping show during this time window.");
        }

        Show show = new Show();
        show.setMovie(movie);
        show.setScreen(screen);
        show.setShowDate(request.getShowDate());
        show.setStartTime(request.getStartTime());
        show.setEndTime(endTime);
        show.setSilverPrice(request.getSilverPrice());
        show.setGoldPrice(request.getGoldPrice());
        show.setPlatinumPrice(request.getPlatinumPrice());
        show.setStatus(ShowStatus.SCHEDULED);

        return mapper.toShowResponse(showRepository.save(show));
    }

    @Transactional
    public void deleteShow(Long showId) {
        Show show = showRepository.findById(showId)
                .orElseThrow(() -> new ResourceNotFoundException("Show not found with ID: " + showId));
        show.setStatus(ShowStatus.CANCELLED);
        showRepository.save(show);
    }
}
