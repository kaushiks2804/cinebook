package com.cinebook.service;

import com.cinebook.dto.show.ShowRequest;
import com.cinebook.dto.show.ShowSeatMapResponse;
import com.cinebook.dto.theatre.ScreenRequest;
import com.cinebook.dto.theatre.ScreenResponse;
import com.cinebook.entity.*;
import com.cinebook.entity.enums.MovieStatus;
import com.cinebook.entity.enums.SeatCategory;
import com.cinebook.exception.ConflictException;
import com.cinebook.mapper.CinebookMapper;
import com.cinebook.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TheatreAndShowServiceTest {

    @Mock
    private TheatreRepository theatreRepository;
    @Mock
    private ScreenRepository screenRepository;
    @Mock
    private SeatRepository seatRepository;
    @Mock
    private ShowRepository showRepository;
    @Mock
    private MovieRepository movieRepository;
    @Mock
    private BookingSeatRepository bookingSeatRepository;

    private TheatreService theatreService;
    private ShowService showService;

    @BeforeEach
    void setUp() {
        CinebookMapper mapper = new CinebookMapper();
        theatreService = new TheatreService(theatreRepository, screenRepository, seatRepository, mapper);
        showService = new ShowService(
                showRepository,
                movieRepository,
                screenRepository,
                seatRepository,
                bookingSeatRepository,
                mapper,
                8,
                new BigDecimal("35.00")
        );
    }

    @Test
    void createScreen_generatesCorrectSeatLayout() {
        Theatre theatre = new Theatre();
        theatre.setId(1L);
        theatre.setName("CineBook Phoenix");

        ScreenRequest req = new ScreenRequest();
        req.setName("Screen 1");
        req.setScreenType("IMAX");
        req.setRows(4);
        req.setSeatsPerRow(5);
        req.setSilverRows(2);
        req.setGoldRows(1);

        when(theatreRepository.findById(1L)).thenReturn(Optional.of(theatre));
        when(screenRepository.existsByTheatreIdAndNameIgnoreCase(1L, "Screen 1")).thenReturn(false);
        when(screenRepository.save(any(Screen.class))).thenAnswer(inv -> {
            Screen s = inv.getArgument(0);
            s.setId(10L);
            return s;
        });

        ScreenResponse res = theatreService.createScreen(1L, req);

        assertEquals(20, res.getTotalSeats());
        verify(seatRepository).saveAll(argThat(seats -> {
            List<Seat> list = (List<Seat>) seats;
            return list.size() == 20
                    && list.stream().filter(s -> s.getCategory() == SeatCategory.SILVER).count() == 10
                    && list.stream().filter(s -> s.getCategory() == SeatCategory.GOLD).count() == 5
                    && list.stream().filter(s -> s.getCategory() == SeatCategory.PLATINUM).count() == 5;
        }));
    }

    @Test
    void createShow_overlappingTimeOnSameScreen_throwsConflict() {
        Movie movie = new Movie();
        movie.setId(1L);
        movie.setDurationMinutes(120);
        movie.setStatus(MovieStatus.NOW_SHOWING);

        Screen screen = new Screen();
        screen.setId(2L);

        ShowRequest req = new ShowRequest();
        req.setMovieId(1L);
        req.setScreenId(2L);
        req.setShowDate(LocalDate.now().plusDays(1));
        req.setStartTime(LocalTime.of(14, 0));
        req.setSilverPrice(new BigDecimal("220"));
        req.setGoldPrice(new BigDecimal("350"));
        req.setPlatinumPrice(new BigDecimal("500"));

        when(movieRepository.findById(1L)).thenReturn(Optional.of(movie));
        when(screenRepository.findById(2L)).thenReturn(Optional.of(screen));
        when(showRepository.findOverlappingShows(eq(2L), any(), any(), any(), isNull()))
                .thenReturn(List.of(new Show()));

        assertThrows(ConflictException.class, () -> showService.createShow(req));
        verify(showRepository, never()).save(any());
    }

    @Test
    void getShowSeatMap_marksOccupiedSeatsUnavailable() {
        Theatre theatre = new Theatre();
        theatre.setId(1L);
        theatre.setName("Luxe");
        theatre.setCity("Mumbai");
        theatre.setAddress("Addr");

        Screen screen = new Screen();
        screen.setId(10L);
        screen.setName("Screen 1");
        screen.setScreenType("IMAX");
        screen.setTotalSeats(2);
        screen.setTheatre(theatre);

        Movie movie = new Movie();
        movie.setId(5L);
        movie.setTitle("Eclipse");
        movie.setLanguage("English");
        movie.setDurationMinutes(140);
        movie.setPosterUrl("p.jpg");

        Show show = new Show();
        show.setId(100L);
        show.setMovie(movie);
        show.setScreen(screen);
        show.setShowDate(LocalDate.now().plusDays(1));
        show.setStartTime(LocalTime.of(18, 0));
        show.setEndTime(LocalTime.of(20, 40));
        show.setSilverPrice(new BigDecimal("200"));
        show.setGoldPrice(new BigDecimal("300"));
        show.setPlatinumPrice(new BigDecimal("450"));

        Seat seat1 = new Seat();
        seat1.setId(1L);
        seat1.setRowLabel("A");
        seat1.setSeatNumber(1);
        seat1.setSeatCode("A1");
        seat1.setCategory(SeatCategory.SILVER);

        Seat seat2 = new Seat();
        seat2.setId(2L);
        seat2.setRowLabel("D");
        seat2.setSeatNumber(1);
        seat2.setSeatCode("D1");
        seat2.setCategory(SeatCategory.GOLD);

        when(showRepository.findById(100L)).thenReturn(Optional.of(show));
        when(seatRepository.findByScreenIdAndActiveTrueOrderByRowLabelAscSeatNumberAsc(10L))
                .thenReturn(List.of(seat1, seat2));
        when(bookingSeatRepository.findOccupiedSeatIdsByShowId(eq(100L), any()))
                .thenReturn(List.of(1L));

        ShowSeatMapResponse map = showService.getShowSeatMap(100L);

        assertEquals(2, map.getSeats().size());
        assertFalse(map.getSeats().get(0).isAvailable());
        assertTrue(map.getSeats().get(1).isAvailable());
        assertEquals(new BigDecimal("300"), map.getSeats().get(1).getPrice());
    }
}
