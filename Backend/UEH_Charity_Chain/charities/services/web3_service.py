import json
from pathlib import Path
from web3 import Web3
import os
from dotenv import load_dotenv

load_dotenv()

SEPOLIA_RPC_URL = os.getenv("SEPOLIA_RPC_URL")
CONTRACT_ADDRESS = os.getenv("CONTRACT_ADDRESS")

w3 = Web3(Web3.HTTPProvider(SEPOLIA_RPC_URL))

BASE_DIR = Path(__file__).resolve().parent
ABI_PATH = BASE_DIR / "contract_abi.json"

with open(ABI_PATH, "r", encoding="utf-8") as file:
    CONTRACT_ABI = json.load(file)

contract = w3.eth.contract(
    address=Web3.to_checksum_address(CONTRACT_ADDRESS),
    abi=CONTRACT_ABI
)


def is_connected():
    return w3.is_connected()


def get_latest_block():
    return w3.eth.block_number


def get_campaign_from_contract(campaign_id):
    campaign = contract.functions.getCampaign(campaign_id).call()

    return {
        "id": campaign[0],
        "creator": campaign[1],
        "name": campaign[2],
        "description": campaign[3],
        "goalAmount": str(Web3.from_wei(campaign[4], "ether")),
        "raisedAmount": str(Web3.from_wei(campaign[5], "ether")),
        "deadline": campaign[6],
        "status": campaign[7],
    }