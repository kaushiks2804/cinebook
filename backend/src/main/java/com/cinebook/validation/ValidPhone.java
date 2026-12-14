package com.cinebook.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = PhoneValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidPhone {
    String message() default "Phone number must be 8 to 20 valid characters (digits, spaces, +, -).";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
