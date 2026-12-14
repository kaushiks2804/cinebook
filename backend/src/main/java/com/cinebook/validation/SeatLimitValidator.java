package com.cinebook.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.HashSet;
import java.util.List;

public class SeatLimitValidator implements ConstraintValidator<ValidSeatLimit, List<Long>> {

    @Override
    public boolean isValid(List<Long> seatIds, ConstraintValidatorContext context) {
        if (seatIds == null || seatIds.isEmpty() || seatIds.size() > 8) {
            return false;
        }
        return new HashSet<>(seatIds).size() == seatIds.size();
    }
}
