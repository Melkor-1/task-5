# Intern Portal – AWS Elastic Beanstalk Deployment

## Overview
Intern Portal is a Node.js and Express-based web application deployed on AWS Elastic Beanstalk, using Amazon RDS (MySQL) as its database. The project demonstrates a complete cloud deployment workflow with environment-based configuration and session-based authentication.

---

## Tech Stack
- Backend: Node.js, Express
- Database: Amazon RDS (MySQL)
- Deployment: AWS Elastic Beanstalk
- Authentication: Express Sessions
- Infrastructure: EC2 and Nginx (managed by Elastic Beanstalk)

---

## Architecture
Browser  
↓  
Elastic Beanstalk (Nginx + Node.js)  
↓  
Amazon RDS (MySQL)

---

## Features
- User signup and login
- Session-based authentication
- Environment-variable–driven configuration
- Production-ready cloud deployment

---

## Local Setup
```bash
git clone <repository-url>
cd intern-portal
npm install
npm start
```

Local configuration uses a `.env` file (not committed).

---

## Database
The database schema is versioned in:
```
schema.sql
```

Initialize the database:
```bash
mysql -h <endpoint> -u <user> -p internee_portal < schema.sql
```

---

## AWS Deployment
The application is deployed using the Elastic Beanstalk CLI.

```bash
eb init
eb create
eb deploy
```

Elastic Beanstalk automatically installs dependencies and runs the application.

---

## Environment Variables (Production)

Managed via Elastic Beanstalk:
```
DB_HOST
DB_USER
DB_PASSWORD
DB_NAME
DB_PORT
```
Set with:
```
eb setenv ...
```
