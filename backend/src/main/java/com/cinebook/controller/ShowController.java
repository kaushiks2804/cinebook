package com.cinebook.controller;

import com.cinebook.dto.show.ShowRequest;
import com.cinebook.dto.show.ShowResponse;
import com.cinebook.dto.show.ShowSeatMapResponse;
import com.cinebook.service.ShowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@Tag(name = "Shows & Seat Map", description = "Schedule shows and fetch real-time seat availability")
public class ShowController {

    private final ShowService showService;

    public ShowController(ShowService showService) {
        this.showService = showService;
    }

    @GetMapping("/shows")
    @Operation(summary = "List scheduled shows with optional filters")
    public ResponseEntity<List<ShowResponse>> getShows(
            @RequestParam(required = false) Long movieId,
            @RequestParam(required = false) Long theatreId,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(showService.getShows(movieId, theatreId, city, date));
    }

    @GetMapping("/movies/{id}/shows")
    @Operation(summary = "List scheduled shows for a specific movie")
    public ResponseEntity<List<ShowResponse>> getMovieShows(
            @PathVariable Long id,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(showService.getShows(id, null, city, date));
    }

    @GetMapping("/shows/{id}/seats")
    @Operation(summary = "Get real-time seat layout and availability for a show")
    public ResponseEntity<ShowSeatMapResponse> getShowSeats(@PathVariable Long id) {
        return ResponseEntity.ok(showService.getShowSeatMap(id));
    }

    @PostMapping("/shows")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Schedule a new movie show with overlap validation (Admin)")
    public ResponseEntity<ShowResponse> createShow(@Valid @RequestBody ShowRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(showService.createShow(request));
    }

    @DeleteMapping("/shows/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cancel a scheduled show (Admin)")
    public ResponseEntity<Void> deleteShow(@PathVariable Long id) {
        showService.deleteShow(id);
        return ResponseEntity.noContent().build();
    }
}
