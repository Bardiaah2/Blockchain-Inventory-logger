// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract InventoryLogger {

    struct Item {
        uint256 id;
        string name;
        uint256 quantity;
    }

    struct UsageLog {
        uint256 itemId;
        address user;
        uint256 timestamp;
        uint256 amountUsed;
    }

    uint256 public nextItemId;

    mapping(uint256 => Item) public items;
    mapping(uint256 => UsageLog[]) public itemLogs;

    // Record usage of an item
    function useItem(uint256 _itemId, uint256 _amountUsed) public {

        items[_itemId].quantity -= _amountUsed;

        itemLogs[_itemId].push(
            UsageLog({
                itemId: _itemId,
                user: msg.sender,
                timestamp: block.timestamp,
                amountUsed: _amountUsed
            })
        );
    }

    // Add a new inventory item
    function addItem(string memory _name, uint256 _quantity) public {
        items[nextItemId] = Item({
            id: nextItemId,
            name: _name,
            quantity: _quantity
        });

        nextItemId++;
    }

    // Get a specific usage log
    function getLog(
        uint256 _itemId,
        uint256 _index
    )
        public
        view
        returns (
            uint256 itemId,
            address user,
            uint256 timestamp,
            uint256 amountUsed
        )
    {
        UsageLog memory log = itemLogs[_itemId][_index];

        return (
            log.itemId,
            log.user,
            log.timestamp,
            log.amountUsed
        );
    }
}