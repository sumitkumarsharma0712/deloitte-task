# DEVELOPMENT PROPOSAL
## Private Machine Telemetry & Health Dashboard

**Prepared For:** Daikibo Industrials Co., Ltd.  
**Project Client:** Daikibo Intranet Operations Group  
**Prepared By:** Lead Solutions Architect & Engineering Team  
**Date:** June 5, 2026

***

### 1. Executive Overview
Daikibo Industrials operates four modern manufacturing facilities globally:
1. **Tokyo (Meiyo)**, Japan
2. **Osaka (Seiko)**, Japan
3. **Berlin**, Germany
4. **Shenzhen**, China

Across these locations, Daikibo collects telemetry from nine critical industrial machines in each factory, resulting in a total of **36 monitored devices**. Currently, this telemetry data is stored in disjointed formats, presenting a significant hurdle for operations supervisors who need immediate visibility into machine performance and breakdown histories.

This proposal outlines the design and implementation of a private, intranet-only Telemetry and Health Status Dashboard. The proposed system will unify the telemetry data from all 36 devices into a single, cohesive, web-based interface. By delivering real-time status updates and breakdown analytics directly to internal stakeholders, Daikibo will minimize factory downtime, streamline maintenance dispatch workflows, and establish a robust foundation for predictive maintenance programs.

> [!NOTE]
> **Key Goal:** Implement a secure, unified single-page dashboard accessible strictly within Daikibo's corporate intranet, synchronized with company-wide Active Directory credentials, supporting expandable views at both the factory and device level.

***

### 2. Scope of Work
The project scope encompasses all aspects of front-end development, back-end data integration, security enforcement, and corporate authentication alignment. The system architecture is structured to ensure zero exposure to the public internet, satisfying the client's stringent data security guidelines.

#### 2.1. Network Security & Intranet-Only Access
The application will be deployed entirely within Daikibo's corporate intranet. Access is restricted to internal IP ranges, and external connections will require active VPN tunnels. As illustrated in **Figure 1 (High-Level Network and Authentication Flow)**, telemetry collectors located at each factory (Meiyo, Seiko, Berlin, and Shenzhen) will push data directly to the central intranet application server via secure internal routes.

#### 2.2. Single Sign-On (SSO) Authentication Sync
To ensure a seamless user experience and strict access management, the dashboard will integrate with Daikibo's internal Active Directory/LDAP authentication server. Users will leverage their existing company-wide corporate credentials to log in, eliminating the need for a separate database of application-specific credentials. Authentication status checks and user permissions will be handled dynamically via security tokens, as depicted in the authentication layer of **Figure 1**.

#### 2.3. Single-Page Collapsible User Interface
The front-end interface consists of a highly responsive, single-page application (SPA). The layout adopts an accordion structure that is collapsible and expandable at multiple layers:
*   **Factory Level Accordion:** Users can expand or collapse the view for each of the four factories. When collapsed, the factory header displays a summary status (e.g., *'All Systems Operational'* or *'2 Warnings, 1 Breakdown'*).
*   **Device Level Accordion:** Expanding a factory row reveals the list of its 9 machines. Each machine shows its current status (Operational, Warning, Offline, or Down) along with real-time telemetry metrics.
*   **Status History Timeline:** Expanding a specific machine row opens a detailed sub-panel showcasing a chronological list of status changes and historical telemetry logs, enabling supervisors to identify recurring faults.

This hierarchical presentation is visualized in **Figure 2 (UI Wireframe Mockup)**, which shows the grid-like structural arrangement and collapsible accordions designed to optimize information density for control-room monitors.

***

### 3. Project Resource & Effort Estimates
The estimated effort required for the implementation of the Daikibo Telemetry Dashboard is **140 man-hours**. This includes comprehensive phases covering requirements gathering, interface design, database design, back-end integration, Active Directory sync, QA testing, and intranet deployment. The detailed breakdown of these hours is provided in Table 1.

| Project Phase & Tasks | Description | Estimated Effort |
| :--- | :--- | :---: |
| **Phase 1: Architecture & UI/UX Design** | Defining database schemas, setting up telemetry integration pipelines, and designing collapsible UI mockups. | 25 Hours |
| **Phase 2: Front-end SPA Development** | Implementing responsive layouts, collapsible accordions at factory/device levels, and historical status components. | 45 Hours |
| **Phase 3: Back-end & Telemetry Sync** | Building the API layer to unify telemetry from the 4 factories and syncing LDAP/Active Directory SSO authentication. | 30 Hours |
| **Phase 4: QA, Testing, & Integration** | Performing intranet security audits, simulated load testing for 36 telemetry streams, and cross-browser quality checks. | 25 Hours |
| **Phase 5: Deployment & Configuration** | Deploying to Daikibo's internal IIS/Apache servers, configuring security certs, and final intranet verification. | 15 Hours |
| **TOTAL** | | **140 Hours** |

***

### 4. Project Timeline & Milestones
To ensure a structured and timely delivery, a four-week development cycle is proposed. Progress will be monitored via weekly milestone reviews with Daikibo's IT Operations Group.

*   **Milestone 1: Architectural Sign-off & UI Wireframes (End of Week 1)**
    *   *Deliverables:* Completion of data transformation schemas, API contracts, and approved front-end mockups. This milestone ensures absolute alignment on the dashboard's design before coding begins.
*   **Milestone 2: Functional Dashboard Prototype (End of Week 2)**
    *   *Deliverables:* Completion of the front-end SPA. The interface will feature functional collapsible factory/device containers populated with simulated static telemetry data for manual UI review.
*   **Milestone 3: SSO Sync & Telemetry Pipeline Integration (End of Week 3)**
    *   *Deliverables:* Full integration of the dashboard with the corporate authentication server. Active telemetry pipelines from Meiyo, Seiko, Berlin, and Shenzhen will be connected to the UI.
*   **Milestone 4: User Acceptance Testing & Deployment (End of Week 4)**
    *   *Deliverables:* Completion of rigorous internal penetration tests, system performance audits, and bug resolution. Final deployment of the application on the intranet server and official project hand-off.

***

### 5. Product Support & SLA
Upon successful deployment, Daikibo Industrials will transition into our continuous product support program. This program is designed to guarantee high system availability and adapt the dashboard to Daikibo's evolving operational needs.
*   **SLA-Driven Bug Fixes:** A dedicated support channel will be established. Critical issues (e.g., telemetry sync failures or authentication blockages) will carry a 4-hour response time and a 24-hour resolution target.
*   **Routine Server Maintenance:** Monthly maintenance windows will be scheduled to check server health, apply operating system security patches, and audit intranet network firewall logs.
*   **Continuous Enhancement Path:** We provide a simplified request workflow for new features (such as custom notification alerts or automated reporting exports) which can be scoped and integrated into minor version releases.
