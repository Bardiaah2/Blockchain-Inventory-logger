# Equipment Usage Logger

This project is a Duo project by Bardia and Matt, as a introduction to blockchain and smart contracts.
The detailed reqs are listed here: [obg-edu.vercel.app](https://obg-edu.vercel.app/#:~:text=Matt%20%2B%20Bardia-,ASSIGNMENT,-Blockchain%20Engineering%20Project)

Our Tech Stack is planned to be:
- Nextjs (Typescript and React) and tailwind as the frontend 
- Flask and MongoDB as the backend 
- and Solidity and Ethers.js for the blockchain and smart contract development
- EVM, Base Sepolia, Hardhat, Metamask are some other tech used specificly for blockchain

## Problem Statement
Shared equipment in makerspaces, university labs, and industrial workshops is typically tracked through paper sign-in sheets 
or spreadsheets. These methods are easily lost, edited, or ignored, which makes it impossible to verify who used a machine, 
when, or for how long. This causes problems with billing, fair access, safety compliance, and predictive maintenance.

## System Flow
User opens the web app and connects MetaMask. The app reads machine data directly from the smart contract and displays the list.
When the user clicks Check In, the frontend calls the contract function, MetaMask prompts the user to sign, and the transaction 
is submitted to Base Sepolia. The contract validates the request, updates state, and emits an event. The frontend listens for 
the event and refreshes the display. Check Out follows the same path in reverse.

## TODO
Bardia: Develop the backend, database, improve the contract, and do more documentation
Matt: 