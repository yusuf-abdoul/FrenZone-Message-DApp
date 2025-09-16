// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IRegistration {
    function getProfile(address user) external view returns (string memory, string memory);
}

contract Chat {
    struct Message {
        address sender;
        string text;
        uint256 timestamp;
    }

    uint256 public messageCount;
    mapping(uint => Message) public messages;

    IRegistration public registry;

    event NewMessage(uint indexed id, address indexed sender, string text, uint256 timestamp);

    constructor(address registryAddr) {
        registry = IRegistration(registryAddr);

    }

    function sendMessage(string calldata _text) external {
        require(bytes(_text).length > 0, "Message cannot be empty");

        uint id = messageCount++;
        messages[id] = Message({sender: msg.sender, text: _text, timestamp: block.timestamp});

    

        emit NewMessage(id, msg.sender, _text, block.timestamp);
    }

    function getMessage(uint id) external view returns (Message memory) {
        require(id <= messageCount, "Invalid message id");

        return messages[id];

    }

}