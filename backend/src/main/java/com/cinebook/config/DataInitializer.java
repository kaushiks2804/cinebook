package com.cinebook.config;

import com.cinebook.entity.*;
import com.cinebook.entity.enums.*;
import com.cinebook.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final ShowRepository showRepository;
    private final SeatRepository seatRepository;
    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            RoleRepository roleRepository,
            UserRepository userRepository,
            ShowRepository showRepository,
            SeatRepository seatRepository,
            BookingRepository bookingRepository,
            BookingSeatRepository bookingSeatRepository,
            PaymentRepository paymentRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.showRepository = showRepository;
        this.seatRepository = seatRepository;
        this.bookingRepository = bookingRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.paymentRepository = paymentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
                .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_USER)));
        Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_ADMIN)));

        User admin = userRepository.findByEmailIgnoreCase("admin@cinebook.com")
                .orElseGet(() -> {
                    User u = new User();
                    u.setFullName("CineBook Administrator");
                    u.setEmail("admin@cinebook.com");
                    u.setPhone("+91-9876543210");
                    u.setPasswordHash(passwordEncoder.encode("Admin@123"));
                    u.setEnabled(true);
                    u.setRoles(Set.of(adminRole, userRole));
                    return userRepository.save(u);
                });

        User demoUser = userRepository.findByEmailIgnoreCase("alex@cinebook.com")
                .orElseGet(() -> {
                    User u = new User();
                    u.setFullName("Alex Mercer");
                    u.setEmail("alex@cinebook.com");
                    u.setPhone("+91-9820112233");
                    u.setPasswordHash(passwordEncoder.encode("User@123"));
                    u.setEnabled(true);
                    u.setRoles(Set.of(userRole));
                    return userRepository.save(u);
                });

        if (bookingRepository.count() == 0) {
            List<Show> shows = showRepository.findAllWithDetails();
            if (!shows.isEmpty()) {
                Show sampleShow = shows.get(0);
                List<Seat> seats = seatRepository.findByScreenIdAndActiveTrueOrderByRowLabelAscSeatNumberAsc(
                        sampleShow.getScreen().getId());
                if (seats.size() >= 2) {
                    List<Seat> chosen = seats.stream()
                            .filter(s -> s.getCategory() == SeatCategory.GOLD)
                            .limit(2)
                            .toList();
                    if (chosen.size() == 2) {
                        BigDecimal subtotal = chosen.stream()
                                .map(s -> sampleShow.getPriceForCategory(s.getCategory()))
                                .reduce(BigDecimal.ZERO, BigDecimal::add);
                        BigDecimal fee = new BigDecimal("70.00");
                        BigDecimal total = subtotal.add(fee);

                        Booking booking = new Booking();
                        booking.setBookingReference("CB-DEMO-1001");
                        booking.setUser(demoUser);
                        booking.setShow(sampleShow);
                        booking.setStatus(BookingStatus.CONFIRMED);
                        booking.setTicketSubtotal(subtotal);
                        booking.setConvenienceFee(fee);
                        booking.setTotalAmount(total);
                        booking.setBookedAt(LocalDateTime.now());
                        booking.setQrPayload("CINEBOOK|CB-DEMO-1001|" + sampleShow.getMovie().getTitle()
                                + "|" + sampleShow.getShowDate() + "|" + sampleShow.getStartTime());
                        Booking savedBooking = bookingRepository.save(booking);

                        for (Seat seat : chosen) {
                            BookingSeat bs = new BookingSeat();
                            bs.setBooking(savedBooking);
                            bs.setShow(sampleShow);
                            bs.setSeat(seat);
                            bs.setPriceAtBooking(sampleShow.getPriceForCategory(seat.getCategory()));
                            bs.setSeatStatus(BookingSeatStatus.BOOKED);
                            bookingSeatRepository.save(bs);
                        }

                        Payment payment = new Payment();
                        payment.setBooking(savedBooking);
                        payment.setTransactionReference("SIM-TXN-DEMO1001");
                        payment.setPaymentMethod(PaymentMethod.UPI);
                        payment.setMaskedAccount("al***@upi");
                        payment.setAmount(total);
                        payment.setStatus(PaymentStatus.SUCCESS);
                        payment.setGatewayMessage("Simulated UPI payment authorized for CB-DEMO-1001");
                        payment.setPaidAt(LocalDateTime.now());
                        paymentRepository.save(payment);
                    }
                }
            }
        }
    }
}
