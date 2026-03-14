# Cloud IAM Monitoring System  

Cloud IAM Monitoring System is a platform designed to monitor and analyze Identity and Access Management (IAM) activities in cloud environments. The system simulates real-time IAM activity streams using bucket-based event grouping and stores monitoring data using Cloudflare cloud storage.

The platform tracks authentication events, role usage, and access requests to help detect suspicious behavior and improve access visibility in cloud systems.

---

## Problem Statement

Cloud platforms rely on IAM systems to control access to resources. However, without proper monitoring, IAM activities can lead to security risks such as:

- Unauthorized access to sensitive resources  
- Privilege misuse or escalation  
- Lack of visibility into user access patterns  

This project implements an IAM monitoring system that collects access events, groups them into monitoring buckets, and stores logs for analysis.

---

## Features

- Monitor IAM authentication and access events  
- Simulated real-time monitoring using bucket-based event grouping  
- Track role and permission usage  
- Store IAM activity logs in cloud storage  
- Analyze access patterns for suspicious behavior  
- Web interface for monitoring IAM activity  

---

## System Overview

The system records IAM-related activities including:

- User login attempts  
- Role and permission usage  
- Access requests to protected resources  

Events are grouped into **time-based buckets** to simulate real-time monitoring behavior. These event buckets are stored in **Cloudflare storage**, allowing scalable log management and monitoring.

---

## System Architecture

The system consists of three main components.

### Frontend
User interface for visualizing IAM monitoring data.

### Backend
Processes authentication events, groups events into monitoring buckets, and records IAM logs.

### Cloud Storage
Cloudflare storage is used to store IAM monitoring data and event logs.

---

## Tech Stack

### Frontend
- React  
- TypeScript  
- Tailwind CSS  

### Backend
- Node.js  
- Express.js  

### Cloud Infrastructure
- Cloudflare (bucket-based storage for event logs)

### Database
- MySQL (for structured IAM data)

### Security Tools
- JWT authentication  
- Password hashing (bcrypt)

---

## Monitoring Model

The system simulates real-time IAM monitoring using **bucket-based activity tracking**.

IAM events are grouped into time intervals (buckets), enabling the system to analyze:

- login frequency  
- access request patterns  
- unusual activity spikes  

This approach is similar to how modern cloud platforms monitor IAM activity streams.

---

## Project Setup

### Prerequisites

- Node.js and npm installed  
- MySQL installed and running  
- Cloudflare account configured

CREATE DATABASE iam_monitoring;
