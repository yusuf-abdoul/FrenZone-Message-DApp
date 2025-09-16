// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Registration {
    struct Profile {
        string name;
        string avatar; // IPFS URI
    }

    mapping(address => Profile) public profiles;
    mapping(string => address) public nameTaken;

    event Registered(address indexed user, string name, string avatar);

    function register(string calldata name, string calldata avatar) external {
        require(nameTaken[name] == address(0), "Name already taken");
        require(bytes(name).length > 0, "Name required");
        require(bytes(avatar).length > 0, "Avatar required");

        profiles[msg.sender] = Profile(name, avatar);
        nameTaken[name] = msg.sender;


        emit Registered(msg.sender, name, avatar);
    }

    function getProfile(address user) external view returns (Profile memory) {
        return profiles[user];
    }
    
}