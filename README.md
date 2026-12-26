# Food delivery system
Needs Java 17+, Maven, Node 18+, MySQL 8.

## Run
    cd backend
    export DB_USER=root DB_PASSWORD=yourpass ADMIN_PASSWORD=ChooseAStrongOne
    mvn spring-boot:run
    # new terminal
    cd frontend && npm install && npm run dev
Open http://localhost:5173 and log in as `admin`.

## Flow
Customer orders -> admin adds a delivery person and assigns the order with distance -> delivery person marks it delivered -> commission appears for admin only.

## Commission (change in application.properties)
25 + 6 x (km beyond 2) + 2% of order value. Example: 5 km, Rs 440 order = 25 + 18 + 8.80 = Rs 51.80

## Before going live
Use HTTPS (Basic auth sends the password on each request), then move to JWT, add login rate limiting,
use a non-root MySQL user, and add payments.
