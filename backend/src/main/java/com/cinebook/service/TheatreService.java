package com.cinebook.service;

import com.cinebook.dto.theatre.*;
import com.cinebook.entity.Screen;
import com.cinebook.entity.Seat;
import com.cinebook.entity.Theatre;
import com.cinebook.entity.enums.SeatCategory;
import com.cinebook.exception.BadRequestException;
import com.cinebook.exception.ConflictException;
import com.cinebook.exception.ResourceNotFoundException;
import com.cinebook.mapper.CinebookMapper;
import com.cinebook.repository.ScreenRepository;
import com.cinebook.repository.SeatRepository;
import com.cinebook.repository.TheatreRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class TheatreService {

    private final TheatreRepository theatreRepository;
    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;
    private final CinebookMapper mapper;

    public TheatreService(
            TheatreRepository theatreRepository,
            ScreenRepository screenRepository,
            SeatRepository seatRepository,
            CinebookMapper mapper
    ) {
        this.theatreRepository = theatreRepository;
        this.screenRepository = screenRepository;
        this.seatRepository = seatRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<TheatreResponse> getTheatres(String city, boolean includeInactive) {
        List<Theatre> theatres;
        if (city != null && !city.isBlank()) {
            theatres = theatreRepository.findByCityIgnoreCaseAndActiveTrueOrderByNameAsc(city.trim());
        } else if (includeInactive) {
            theatres = theatreRepository.findAll();
        } else {
            theatres = theatreRepository.findByActiveTrueOrderByCityAscNameAsc();
        }

        return theatres.stream()
                .map(t -> mapper.toTheatreResponse(t, screenRepository.findByTheatreIdOrderByNameAsc(t.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> getActiveCities() {
        return theatreRepository.findDistinctActiveCities();
    }

    @Transactional(readOnly = true)
    public TheatreResponse getTheatreById(Long id) {
        Theatre theatre = theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with ID: " + id));
        List<Screen> screens = screenRepository.findByTheatreIdOrderByNameAsc(id);
        return mapper.toTheatreResponse(theatre, screens);
    }

    @Transactional(readOnly = true)
    public List<ScreenResponse> getScreensByTheatre(Long theatreId) {
        if (!theatreRepository.existsById(theatreId)) {
            throw new ResourceNotFoundException("Theatre not found with ID: " + theatreId);
        }
        return screenRepository.findByTheatreIdOrderByNameAsc(theatreId).stream()
                .map(mapper::toScreenResponse)
                .toList();
    }

    @Transactional
    public TheatreResponse createTheatre(TheatreRequest request) {
        if (theatreRepository.existsByNameIgnoreCaseAndCityIgnoreCase(request.getName().trim(), request.getCity().trim())) {
            throw new ConflictException("A theatre with this name already exists in " + request.getCity().trim());
        }
        Theatre theatre = new Theatre();
        theatre.setName(request.getName().trim());
        theatre.setCity(request.getCity().trim());
        theatre.setAddress(request.getAddress().trim());
        theatre.setPhone(request.getPhone().trim());
        theatre.setActive(request.isActive());

        Theatre saved = theatreRepository.save(theatre);
        return mapper.toTheatreResponse(saved, List.of());
    }

    @Transactional
    public TheatreResponse updateTheatre(Long id, TheatreRequest request) {
        Theatre theatre = theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with ID: " + id));
        theatre.setName(request.getName().trim());
        theatre.setCity(request.getCity().trim());
        theatre.setAddress(request.getAddress().trim());
        theatre.setPhone(request.getPhone().trim());
        theatre.setActive(request.isActive());

        Theatre saved = theatreRepository.save(theatre);
        return mapper.toTheatreResponse(saved, screenRepository.findByTheatreIdOrderByNameAsc(id));
    }

    @Transactional
    public void deleteTheatre(Long id) {
        Theatre theatre = theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with ID: " + id));
        theatreRepository.delete(theatre);
    }

    @Transactional
    public ScreenResponse createScreen(Long theatreId, ScreenRequest request) {
        Theatre theatre = theatreRepository.findById(theatreId)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with ID: " + theatreId));
        if (screenRepository.existsByTheatreIdAndNameIgnoreCase(theatreId, request.getName().trim())) {
            throw new ConflictException("Screen '" + request.getName().trim() + "' already exists in this theatre.");
        }

        validateRowSplit(request.getRows(), request.getSilverRows(), request.getGoldRows());

        Screen screen = new Screen();
        screen.setTheatre(theatre);
        screen.setName(request.getName().trim());
        screen.setScreenType(request.getScreenType().trim().toUpperCase());
        screen.setTotalSeats(request.getRows() * request.getSeatsPerRow());
        screen.setActive(true);
        Screen savedScreen = screenRepository.save(screen);

        List<Seat> seats = buildSeatGrid(savedScreen, request.getRows(), request.getSeatsPerRow(),
                request.getSilverRows(), request.getGoldRows());
        seatRepository.saveAll(seats);

        return mapper.toScreenResponse(savedScreen);
    }

    @Transactional
    public ScreenResponse reconfigureScreenSeats(Long screenId, SeatLayoutRequest request) {
        Screen screen = screenRepository.findById(screenId)
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with ID: " + screenId));

        validateRowSplit(request.getRows(), request.getSilverRows(), request.getGoldRows());

        seatRepository.deleteByScreenId(screenId);
        seatRepository.flush();

        List<Seat> seats = buildSeatGrid(screen, request.getRows(), request.getSeatsPerRow(),
                request.getSilverRows(), request.getGoldRows());
        seatRepository.saveAll(seats);

        screen.setTotalSeats(seats.size());
        return mapper.toScreenResponse(screenRepository.save(screen));
    }

    private void validateRowSplit(int totalRows, int silverRows, int goldRows) {
        if (silverRows + goldRows > totalRows) {
            throw new BadRequestException("Sum of Silver and Gold rows cannot exceed total rows.");
        }
    }

    private List<Seat> buildSeatGrid(Screen screen, int rows, int seatsPerRow, int silverRows, int goldRows) {
        List<Seat> seats = new ArrayList<>(rows * seatsPerRow);
        for (int r = 0; r < rows; r++) {
            String rowLabel = String.valueOf((char) ('A' + r));
            SeatCategory category;
            if (r < silverRows) {
                category = SeatCategory.SILVER;
            } else if (r < silverRows + goldRows) {
                category = SeatCategory.GOLD;
            } else {
                category = SeatCategory.PLATINUM;
            }
            for (int n = 1; n <= seatsPerRow; n++) {
                Seat seat = new Seat();
                seat.setScreen(screen);
                seat.setRowLabel(rowLabel);
                seat.setSeatNumber(n);
                seat.setSeatCode(rowLabel + n);
                seat.setCategory(category);
                seat.setActive(true);
                seats.add(seat);
            }
        }
        return seats;
    }
}
