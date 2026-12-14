package com.cinebook.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = SeatLimitValidator.class)
@Target({ElementType.FIELD})
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidSeatLimit {
    String message() default "You can select between 1 and 8 unique seats per booking.";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
