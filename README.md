# UEH Charity Chain

A decentralized charity crowdfunding platform built on Ethereum blockchain technology. The system enhances transparency, accountability, and trust in fundraising activities through smart contracts, decentralized storage, and immutable transaction records.

## Overview

UEH Charity Chain is a blockchain-based crowdfunding application developed for academic purposes. The platform allows users to create fundraising campaigns, donate through Ethereum wallets, monitor campaign progress, and track all transactions transparently on-chain.

The system combines a React frontend, Django REST API backend, Ethereum smart contracts, MetaMask wallet integration, and IPFS-based image storage.

## Features

### Student Functions

* Browse fundraising campaigns
* Connect MetaMask wallet
* Donate to charity campaigns
* View donation history
* Monitor fundraising progress

### Administrator Functions

* Create fundraising campaigns
* Manage campaign status (ACTIVE, PAUSED, COMPLETED, FAILED)
* Review campaign activities
* Withdraw collected funds
* Process refunds
* Publish spending reports

### Blockchain Functions

* Ethereum smart contract integration
* On-chain donation transactions
* Wallet authentication through MetaMask
* Transparent fundraising records

### IPFS Integration

* Decentralized image storage
* Campaign image upload through Pinata IPFS
* Reduced dependency on centralized storage systems

---

## Technology Stack

### Frontend

* React
* Vite
* Axios
* Ethers.js

### Backend

* Django
* Django REST Framework

### Blockchain

* Solidity
* Ethereum
* MetaMask

### Storage

* IPFS (Pinata)

### Database

* SQLite (Development Environment)

---

## Project Structure

```text
UEH-Charity-Chain
├── Backend/
│   └── UEH_Charity_Chain/
│       ├── charities/          # Main fundraising application
│       ├── charity_platform/   # Django project configuration
│       ├── donations/          # Donation module
│       └── manage.py
│
├── src/
│   ├── contracts/             # Smart contract ABI files
│   └── services/              # API, IPFS and Web3 services
│
├── public/
├── App.jsx
├── package.json
└── vite.config.js
```

---

## Main Modules

### Campaign Management

Handles creation, approval, update, and lifecycle management of fundraising campaigns.

### Donation Management

Records donations and synchronizes fundraising information between blockchain transactions and backend services.

### Refund Management

Supports refund processing for unsuccessful campaigns.

### Withdrawal Management

Allows authorized administrators to withdraw collected funds after campaign completion.

### Spending Reports

Provides transparency by publishing expenditure reports after fundraising activities.

---

## Testing

The backend includes automated test cases for campaign and donation workflows.

Example validation:

* Donation is accepted only when campaign status is `ACTIVE`.
* Donation is rejected when campaign status is `PAUSED`.
* Fundraising amount is updated correctly after successful donations.

Run tests:

```bash
python manage.py test charities.tests
```

Current Result:

```text
Ran 7 tests

OK
```

---

## Installation

### Backend

```bash
cd Backend/UEH_Charity_Chain

pip install -r requirements.txt

python manage.py migrate

python manage.py runserver
```

Backend URL:

```text
http://127.0.0.1:8000
```

### Frontend

```bash
npm install

npm run dev
```

Frontend URL:

```text
http://127.0.0.1:5173
```

---

## Future Improvements

* Smart contract deployment on public Ethereum networks
* Multi-signature fund withdrawal
* NFT donation certificates
* DAO-based campaign governance
* Enhanced audit logging and analytics

---

## Academic Information

**Project:** UEH Charity Chain

**Program:** Information Security

**Institution:** University of Economics Ho Chi Minh City (UEH)

**Purpose:** Blockchain-based Charity Crowdfunding System
