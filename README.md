# DeliveryLens --- Project Delivery Risk & Health Intelligence Platform

> A Java Full Stack Microservices application for understanding project
> delivery health, identifying execution risks, analyzing delivery
> impact, and presenting actionable project intelligence through a
> role-aware enterprise dashboard.

## 📌 Overview

**DeliveryLens** is a project delivery intelligence platform designed to
help project teams understand the current health of their projects and
identify delivery risks before they become major problems.

It brings together:

-   Project and task management
-   Team assignment and role-based project visibility
-   Task dependencies and critical path analysis
-   Blocker management and blocker aging
-   Rule-based delay impact analysis
-   Change request impact assessment
-   Deterministic project health scoring
-   Ranked delivery risk factors
-   AI-assisted explanations and mitigation recommendations
-   In-app notifications
-   Role-specific dashboards

### Core Principle

> **Core business decisions are deterministic and explainable. AI
> assists with understanding the results but does not make the business
> calculations.**

------------------------------------------------------------------------

## 🎯 Problem Statement

Project delivery becomes difficult to monitor when information is
distributed across tasks, blockers, dependencies, delays, change
requests, and team activity.

A project may appear healthy from a simple task-completion percentage
while still having overdue tasks, blocked critical-path activities,
aging blockers, downstream delay impact, or high-impact change requests.

DeliveryLens combines these signals into a single project delivery
intelligence experience.

------------------------------------------------------------------------

## 🏗️ Architecture

DeliveryLens uses a **Java Full Stack Microservices Architecture**.

``` text
                         ┌──────────────────────────┐
                         │     React Frontend       │
                         │ TypeScript + Material UI │
                         └────────────┬─────────────┘
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │       API Gateway        │
                         │  Spring Cloud Gateway    │
                         └────────────┬─────────────┘
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │   Eureka Service Registry│
                         │       Discovery          │
                         └────────────┬─────────────┘
                                      │
             ┌────────────────────────┼────────────────────────┐
             │                        │                        │
             ▼                        ▼                        ▼
┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│ identity-access-     │  │ project-task-service │  │ impact-analysis-     │
│ service              │  │                      │  │ service              │
└──────────────────────┘  └──────────────────────┘  └──────────────────────┘
             │                        │                        │
             │                        ▼                        ▼
             │             ┌──────────────────────┐  ┌──────────────────────┐
             │             │ health-risk-service  │  │ notification-service │
             │             └──────────────────────┘  └──────────────────────┘
             │
             ▼
┌──────────────────────┐
│ ai-insight-service   │
│ Gemini + Java        │
│ deterministic        │
│ fallback             │
└──────────────────────┘
```

------------------------------------------------------------------------

# 🧩 Microservices

## 1. `identity-access-service`

Responsible for identity and access management.

### Responsibilities

-   User registration
-   Secure login
-   Password validation
-   JWT generation
-   Role information
-   Authenticated user identity

Roles:

``` text
PROJECT_MANAGER
TEAM_LEAD
TEAM_MEMBER
```

------------------------------------------------------------------------

## 2. `project-task-service`

Core project execution service.

### Responsibilities

-   Project management
-   Task management
-   Milestone management
-   Task assignment
-   Task dependencies
-   Critical path calculation
-   Blocker management
-   Blocker aging
-   Project team membership

------------------------------------------------------------------------

## 3. `impact-analysis-service`

Responsible for delivery-impact analysis.

### Responsibilities

-   Delayed-task analysis
-   Downstream task impact
-   Estimated schedule impact
-   Critical-path impact
-   Change request lifecycle
-   Change request impact assessment
-   Estimated effort impact
-   High-impact event notification triggers

Results are presented as **rule-based estimates based on current project
data**, not predictive guarantees.

------------------------------------------------------------------------

## 4. `health-risk-service`

Responsible for project health and delivery risk intelligence.

### Responsibilities

-   Deterministic health score calculation
-   Green / Yellow / Red classification
-   Category deduction breakdown
-   Ranked risk factors
-   Health history
-   Blocker-related risk signals
-   Workload/overallocation signals
-   Health-status notification triggers

### Health Score

The score starts at 100 and applies bounded deductions:

``` text
Health Score = max(0, 100 - Total Deductions)
```

The four deduction categories are:

``` text
Task / Schedule
Blockers
Critical Path
Delay Impact
```

Status is classified as:

``` text
GREEN   → Healthy
YELLOW  → Moderate delivery risk
RED     → Critical delivery risk
```

Exact scoring weights and thresholds are treated as configurable
business rules.

------------------------------------------------------------------------

## 5. `ai-insight-service`

Provides AI-assisted project explanations.

### Gemini is used for

-   Explaining calculated project results
-   Summarizing project risks
-   Suggesting practical mitigation actions
-   Presenting results in Project Manager-friendly language

### Gemini does NOT

-   Calculate health scores
-   Calculate risk levels
-   Calculate critical paths
-   Calculate delay impact
-   Calculate change-request impact
-   Override deterministic business results

The AI receives structured results that have already been calculated by
Java services.

### Failure Handling

If Gemini is unavailable, slow, rate-limited, or returns an invalid
response, the application returns a **deterministic Java-generated
fallback insight**.

> AI failure does not break the core application.

------------------------------------------------------------------------

## 6. `notification-service`

Responsible for receiving and storing notifications.

  -----------------------------------------------------------------------
  Event                               Triggering Service
  ----------------------------------- -----------------------------------
  Health status change                `health-risk-service`

  Critical task delay / high delay    `impact-analysis-service`
  impact                              

  High-severity blocker exceeding     `project-task-service`
  aging threshold                     

  High-impact change request          `impact-analysis-service`
  -----------------------------------------------------------------------

The notification service is a receiver and storage service. It does not
call other business microservices.

Features:

-   In-app notifications
-   Notification history
-   Read/unread state
-   Unread count
-   User-specific visibility

------------------------------------------------------------------------

# 🌐 Infrastructure

## API Gateway

DeliveryLens uses **Spring Cloud Gateway** as the frontend's backend
entry point.

``` text
React → API Gateway → Microservices
```

## Eureka Service Registry

DeliveryLens uses **Netflix Eureka** for service discovery.

Microservices register themselves with Eureka so internal services can
discover each other without hardcoded service locations.

------------------------------------------------------------------------

# 🔐 Security Architecture

Security is implemented at the **microservice layer**, with the API
Gateway acting as the central entry point.

The primary identity functionality is provided by:

``` text
identity-access-service
```

Protected business services use Spring Security to validate
authenticated requests and enforce authorization.

## JWT Authentication Flow

``` text
User
 │
 ▼
React Frontend
 │ Login credentials
 ▼
API Gateway
 │
 ▼
identity-access-service
 │
 │ Validate credentials
 │
 └──────► Generate JWT
              │
              ▼
        React receives JWT
              │
              ▼
        Subsequent requests
              │
              ▼
         API Gateway
              │
              ▼
       Protected Service
              │
              ▼
       Spring Security
              │
              ▼
       JWT validation
              │
              ▼
        UserPrincipal
```

The authenticated identity and role are then used for authorization.

------------------------------------------------------------------------

# 👥 Role-Based Access Control

## PROJECT_MANAGER

Can:

-   Create projects
-   Manage owned projects
-   Review project health
-   Review risks
-   Analyze delivery impact
-   Manage change requests
-   View AI insights
-   Review notifications

A Project Manager does not automatically receive access to every
project.

## TEAM_LEAD

Can:

-   View assigned projects
-   Manage authorized project work
-   Manage tasks where permitted
-   Review blockers and risks
-   Assess authorized change requests
-   Monitor team execution

## TEAM_MEMBER

Can:

-   View assigned work
-   Update permitted assigned tasks
-   Report blockers
-   View relevant project information
-   View personal notifications

------------------------------------------------------------------------

# 🔒 Project-Level Data Scoping

Project visibility is enforced on the backend.

The frontend is never trusted to decide whether a user may access a
project.

### Project Manager

``` text
project.projectManagerId == authenticatedUserId
```

### Team Lead

``` text
project.teamLeadId == authenticatedUserId
```

### Team Member

A Team Member can access projects where the authenticated user is
explicitly associated with the project and/or assigned project work.

The project-team model uses:

``` text
project_members
```

for explicit Team Member association.

### Why backend authorization matters

Hiding Project B in the frontend is not sufficient because a user could
still attempt:

``` text
GET /api/projects/2
```

DeliveryLens validates project access on the backend:

``` text
Request
  ↓
JWT Authentication
  ↓
Authenticated User
  ↓
Find Project
  ↓
Validate Project Access
  ↓
Allowed → Return data
Denied  → HTTP 403
```

------------------------------------------------------------------------

# 🔗 Inter-Service Communication

DeliveryLens uses **OpenFeign** for synchronous request/response
communication.

Example:

``` text
health-risk-service
        │
        │ OpenFeign
        ▼
project-task-service
```

Health Risk can obtain project tasks, blockers, and critical-path
information from the Project & Task service and delay-impact information
from the Impact Analysis service.

### Synchronous communication

``` text
Service A
   │
   │ request
   ▼
Service B
   │
   │ response
   ▼
Service A
```

The caller waits for the response.

------------------------------------------------------------------------

# 🧠 Critical Path Analysis

DeliveryLens identifies tasks that directly influence planned project
completion.

The UI presents the result as an understandable sequence:

``` text
Task A → Task B → Task C → Task D
```

Users can understand:

-   Critical tasks
-   Blocked critical tasks
-   Overdue critical tasks
-   Delivery-risk status

### Status

**ON TRACK** --- critical-path tasks exist but none are currently
blocked or overdue.

**AT RISK** --- a critical-path activity is blocked or overdue.

------------------------------------------------------------------------

# ⏱️ Delay Impact Analysis

The UI uses a simple three-step flow:

``` text
1. Select delayed task
          ↓
2. Enter delay days
          ↓
3. Analyze impact
```

The result includes:

-   Delayed task
-   Delay duration
-   Affected downstream tasks
-   Estimated schedule impact
-   Critical-path impact
-   Overall impact

The result is explicitly presented as a **rule-based estimate based on
current project dependencies and schedule data**.

------------------------------------------------------------------------

# 🚧 Blocker Management

Users can:

-   Report blockers
-   View open blockers
-   Resolve blockers
-   Set severity
-   Track blocker aging

Blockers can contribute to health deductions, ranked risk factors, and
notification triggers.

A high-severity blocker exceeding the configured aging threshold can
trigger a notification.

------------------------------------------------------------------------

# 🔁 Change Request Management

DeliveryLens supports:

``` text
SUBMITTED
    ↓
ASSESSED
    ↓
APPROVED / REJECTED
```

Change requests can include:

-   Title
-   Description
-   Project association
-   Estimated effort impact
-   Estimated schedule impact
-   Affected tasks
-   Critical-path impact

High-impact change requests can trigger notifications.

------------------------------------------------------------------------

# 🤖 AI-Assisted Insights

The architecture separates business decision-making from AI explanation:

``` text
Project Data
    ↓
Java Deterministic Rules
    ↓
Calculated Results
    ↓
ai-insight-service
    ↓
Gemini
    ↓
Human-Friendly Explanation
```

This keeps important project-health decisions predictable, testable, and
explainable.

------------------------------------------------------------------------

# 📊 Health & Risk Experience

The Health & Risk page explains both the final score and the reason
behind it.

Example:

``` text
Health Score
65 / 100

100 - Total Deductions = 65

Task / Schedule     -12
Blockers            -10
Critical Path        -8
Delay Impact         -5
-------------------------
Total Deduction     -35
```

The page also presents ranked risk factors so users can understand what
needs attention.

------------------------------------------------------------------------

# 📢 Notifications

DeliveryLens supports in-app notifications for important delivery
conditions:

-   Health status changes
-   Critical task delays
-   High delay impact
-   High-severity aged blockers
-   High-impact change requests

Users can:

-   View notifications
-   View notification history
-   See unread count
-   Mark notifications as read

------------------------------------------------------------------------

# 🖥️ Role-Specific Dashboards

The dashboard is designed as a role-specific landing experience rather
than a duplicate sidebar.

## PROJECT_MANAGER

Focus:

> **Portfolio health and delivery attention**

Shows:

-   Managed project portfolio
-   Project status and priority
-   Health status
-   Team Lead information
-   Portfolio health snapshot
-   Blocked tasks
-   Overdue tasks
-   Notification attention

## TEAM_LEAD

Focus:

> **Team execution and delivery progress**

Shows:

-   Led projects
-   Project execution information
-   Team task summaries
-   Completed work
-   In-progress work
-   Blocked/overdue work

## TEAM_MEMBER

Focus:

> **My assigned delivery work**

Shows:

-   Assigned tasks
-   Status
-   Priority
-   Due date
-   Progress
-   Attention-required tasks
-   Upcoming work

Health & Risk and AI Insights are intentionally not presented as Team
Member dashboard sections.

------------------------------------------------------------------------

# 🎨 UX Philosophy

DeliveryLens keeps complex business logic underneath while presenting
simple decision-making information to users.

Instead of exposing raw data such as:

``` text
criticalTaskIds = [12, 14, 19]
```

the interface communicates:

``` text
AT RISK

2 critical activities are blocked
1 critical activity is overdue
```

Similarly, delay analysis is presented through an executive summary
rather than raw technical calculations.

> **Complex business logic underneath, simple decision-making experience
> on top.**

------------------------------------------------------------------------

# 🧰 Technology Stack

### Frontend

-   React
-   TypeScript
-   HTML
-   CSS
-   Material UI
-   React Router DOM
-   Vite

### Backend

-   Java 17
-   Spring Boot
-   Spring Security
-   Spring Data JPA
-   PostgreSQL

### Microservices / Cloud

-   Spring Cloud Gateway
-   Netflix Eureka
-   OpenFeign

### Testing

-   JUnit 5
-   Mockito

### Logging

-   SLF4J
-   Logback

### AI

-   Gemini API
-   Free tier
-   Deterministic Java fallback

------------------------------------------------------------------------

# 🗄️ Data Architecture

PostgreSQL is used for persistent business data.

Business ownership is separated by service.

``` text
identity-access-service
    → identity and access

project-task-service
    → projects, tasks, dependencies, blockers,
      milestones, project membership

impact-analysis-service
    → delay analysis and change requests

health-risk-service
    → health and health history

notification-service
    → notifications
```

Risk factors are generated from current project data and deterministic
rules rather than requiring a separate risk table.

------------------------------------------------------------------------

# 🧪 Testing

### Backend

``` bash
cd project-task-service
.\mvnw.cmd test
```

``` bash
cd health-risk-service
.\mvnw.cmd test
```

``` bash
cd impact-analysis-service
.\mvnw.cmd test
```

### Frontend

``` bash
cd deliverylens-frontend
npx tsc --noEmit
```

``` bash
npx vite build
```

Testing covers important areas such as health calculation, risk
classification, blocker deductions, critical-path risk, delay-impact
deductions, risk-factor generation, health history, project access
control, and team scoping.

------------------------------------------------------------------------

# 🚀 Local Setup

## Prerequisites

-   Java 17
-   Maven / Maven Wrapper
-   Node.js
-   npm
-   PostgreSQL
-   Git

## Clone

``` bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd DeliveryLens
```

## Database

Configure PostgreSQL databases and update each service's:

``` text
spring.datasource.url
spring.datasource.username
spring.datasource.password
```

## Start Services

Start:

``` text
service-registry
identity-access-service
project-task-service
impact-analysis-service
health-risk-service
ai-insight-service
notification-service
api-gateway
```

Then start the frontend:

``` bash
cd deliverylens-frontend
npm install
npm run dev
```

The frontend should communicate with the backend through the API
Gateway.

------------------------------------------------------------------------

# 🔧 Configuration

Important backend configuration areas include:

``` text
spring.application.name
server.port
spring.datasource.url
spring.datasource.username
spring.datasource.password
eureka.client.service-url.defaultZone
```

Gemini configuration should be provided through the configured
application/environment settings.

**Never commit private API keys, JWT secrets, or database passwords to
GitHub.**

------------------------------------------------------------------------

# 🧱 Repository Structure

``` text
DeliveryLens/
│
├── api-gateway/
├── service-registry/
│
├── identity-access-service/
├── project-task-service/
├── impact-analysis-service/
├── health-risk-service/
├── ai-insight-service/
├── notification-service/
│
└── deliverylens-frontend/
```

The backend services follow a Spring Boot layered structure, while the
frontend is organized around React pages, components, services, types,
and routing.

------------------------------------------------------------------------

# 📋 Feature Matrix

  Feature                    Service
  -------------------------- ------------------------------------------------
  Registration               `identity-access-service`
  Login                      `identity-access-service`
  JWT Authentication         `identity-access-service` / protected services
  Role-Based Authorization   Spring Security
  Project Management         `project-task-service`
  Team Assignment            `project-task-service`
  Task Management            `project-task-service`
  Milestones                 `project-task-service`
  Dependencies               `project-task-service`
  Critical Path              `project-task-service`
  Blockers                   `project-task-service`
  Delay Impact               `impact-analysis-service`
  Change Requests            `impact-analysis-service`
  Health Score               `health-risk-service`
  Risk Factors               `health-risk-service`
  Health History             `health-risk-service`
  AI Insights                `ai-insight-service`
  Notifications              `notification-service`
  Service Discovery          Eureka
  API Routing                Spring Cloud Gateway
  Inter-Service Calls        OpenFeign

------------------------------------------------------------------------

# 🔄 End-to-End Example

``` text
Project Manager logs in
        ↓
identity-access-service
        ↓
JWT issued
        ↓
Dashboard
        ↓
API Gateway
        ↓
Authorized project data
        ↓
Project / Tasks / Blockers / Dependencies
        ↓
Critical Path + Delay Impact
        ↓
Health Risk Service
        ↓
Deterministic Health Score
        ↓
Ranked Risk Factors
        ↓
AI Insight Service
        ↓
Human-Friendly Explanation
        ↓
Notification Service
        ↓
Relevant users receive notifications
```

------------------------------------------------------------------------

# 🎯 Example Business Scenario

Consider:

``` text
Task A → Task B → Task C → Task D
```

Suppose Task B becomes blocked and is on the critical path. The blocker
remains open beyond its configured aging threshold.

DeliveryLens can:

1.  Identify the blocker.
2.  Detect the critical-path relationship.
3.  Apply deterministic health deductions.
4.  Generate a ranked risk factor.
5.  Mark the critical path as `AT RISK`.
6.  Trigger the relevant notification.
7.  Allow delay-impact analysis.
8.  Generate an AI explanation and mitigation recommendation.
9.  Return a deterministic fallback explanation if Gemini is
    unavailable.

This demonstrates how multiple microservices collaborate around a single
delivery-risk scenario.

------------------------------------------------------------------------

# 🧭 Design Principles

### 1. Deterministic Core Logic

Important calculations are performed by Java business rules.

### 2. AI as an Assistant

AI explains and recommends; it does not become the source of truth.

### 3. Backend-Enforced Security

Authorization is validated on the server.

### 4. Role-Aware Experience

Users see information relevant to their responsibilities.

### 5. Explainable Intelligence

Health scores and risks show why a result was produced.

### 6. Clear Service Ownership

Each business capability has a dedicated microservice boundary.

### 7. User-Friendly Complexity

Complex delivery calculations are converted into understandable
executive information.

------------------------------------------------------------------------

# 🚫 Version 1 Out of Scope

-   Custom ML model training
-   Python backend services
-   Advanced predictive analytics using historical enterprise datasets
-   Email notifications
-   SMS notifications
-   Real-time chat/collaboration
-   Jira or external project-management integrations
-   Advanced reporting/export
-   Complex cloud deployment

------------------------------------------------------------------------

# ⚠️ Assumptions

-   Exact health-score weights and thresholds are configurable business
    rules.
-   Blocker-aging thresholds are configurable.
-   Gemini free-tier limits apply.
-   AI insights are generated on demand.
-   Version 1 uses in-app notifications.
-   Project data may be created manually for demonstration.
-   Detailed API contracts and database design are separate
    technical-design concerns.

------------------------------------------------------------------------

# 💼 Interview / Presentation Summary

> **DeliveryLens is a Java Spring Boot microservices-based project
> delivery intelligence platform. It helps Project Managers and delivery
> teams monitor project health, identify risks, analyze critical-path
> and delay impact, manage blockers and change requests, and receive
> AI-assisted explanations. The core calculations such as health scores,
> critical paths, and delivery impacts are deterministic Java business
> logic, while Gemini is used only for explanation and mitigation
> recommendations. The system uses JWT-based authentication, role-based
> authorization, Eureka for service discovery, Spring Cloud Gateway for
> routing, OpenFeign for synchronous inter-service communication,
> PostgreSQL for persistence, and React with TypeScript and Material UI
> for the frontend.**

------------------------------------------------------------------------

# 🏆 Key Highlights

  Area                  DeliveryLens
  --------------------- -------------------------------------
  Architecture          Java Full Stack Microservices
  Security              JWT + Spring Security + RBAC
  Discovery             Eureka
  Gateway               Spring Cloud Gateway
  Communication         OpenFeign
  Database              PostgreSQL
  Frontend              React + TypeScript + Material UI
  Health Intelligence   Deterministic Java rules
  Risk Analysis         Ranked deterministic risk factors
  AI                    Gemini explanation + mitigation
  AI Resilience         Java deterministic fallback
  Notifications         In-app
  UX                    Role-specific enterprise dashboards
  Testing               JUnit 5 + Mockito

------------------------------------------------------------------------

# 📌 Project Status

**DeliveryLens Version 1**

The core project-management, delivery-risk, impact-analysis, AI-insight,
notification, security, team-scoping, and role-aware dashboard
functionality has been implemented.

DeliveryLens is designed as an implementation-ready full-stack
microservices project demonstrating modern Java backend development,
microservices architecture, security, frontend engineering, testing,
deterministic business intelligence, and AI-assisted application design.

------------------------------------------------------------------------

## ⭐ DeliveryLens

**Turning project execution data into understandable delivery
intelligence.**
