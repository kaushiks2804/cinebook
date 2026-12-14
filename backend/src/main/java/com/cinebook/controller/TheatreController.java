package com.cinebook.controller;

import com.cinebook.dto.theatre.*;
import com.cinebook.service.TheatreService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@Tag(name = "Theatres & Screens", description = "Browse theatres, cities, screens, and configure seat layouts")
public class TheatreController {

    private final TheatreService theatreService;

    public TheatreController(TheatreService theatreService) {
        this.theatreService = theatreService;
    }

    @GetMapping("/theatres")
    @Operation(summary = "List active theatres optionally filtered by city")
    public ResponseEntity<List<TheatreResponse>> getTheatres(@RequestParam(required = false) String city) {
        return ResponseEntity.ok(theatreService.getTheatres(city, false));
    }

    @GetMapping("/theatres/cities")
    @Operation(summary = "List cities with active theatres")
    public ResponseEntity<List<String>> getCities() {
        return ResponseEntity.ok(theatreService.getActiveCities());
    }

    @GetMapping("/theatres/{id}")
    @Operation(summary = "Get theatre details by ID")
    public ResponseEntity<TheatreResponse> getTheatreById(@PathVariable Long id) {
        return ResponseEntity.ok(theatreService.getTheatreById(id));
    }

    @GetMapping("/theatres/{id}/screens")
    @Operation(summary = "List screens for a theatre")
    public ResponseEntity<List<ScreenResponse>> getScreensByTheatre(@PathVariable Long id) {
        return ResponseEntity.ok(theatreService.getScreensByTheatre(id));
    }

    @PostMapping("/theatres")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add a new theatre (Admin)")
    public ResponseEntity<TheatreResponse> createTheatre(@Valid @RequestBody TheatreRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(theatreService.createTheatre(request));
    }

    @PutMapping("/theatres/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update a theatre (Admin)")
    public ResponseEntity<TheatreResponse> updateTheatre(@PathVariable Long id, @Valid @RequestBody TheatreRequest request) {
        return ResponseEntity.ok(theatreService.updateTheatre(id, request));
    }

    @DeleteMapping("/theatres/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a theatre (Admin)")
    public ResponseEntity<Void> deleteTheatre(@PathVariable Long id) {
        theatreService.deleteTheatre(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/theatres/{id}/screens")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new screen with seat grid for a theatre (Admin)")
    public ResponseEntity<ScreenResponse> createScreen(@PathVariable Long id, @Valid @RequestBody ScreenRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(theatreService.createScreen(id, request));
    }

    @PutMapping("/screens/{screenId}/seats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Reconfigure seat layout and categories for a screen (Admin)")
    public ResponseEntity<ScreenResponse> configureSeats(
            @PathVariable Long screenId,
            @Valid @RequestBody SeatLayoutRequest request
    ) {
        return ResponseEntity.ok(theatreService.reconfigureScreenSeats(screenId, request));
    }
}
