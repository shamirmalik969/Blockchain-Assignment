// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract StudentNotebook {
    mapping(address => string) private _notes;
    mapping(address => string) private _nicknames;
    mapping(address => bool) private _hasNote;

    uint256 public noteCount;

    event NicknameUpdated(address indexed user, string nickname);
    event NoteUpdated(address indexed user, string note);

    function setNickname(string calldata nickname) external {
        _nicknames[msg.sender] = nickname;
        emit NicknameUpdated(msg.sender, nickname);
    }

    function setNote(string calldata note_) external {
        if (!_hasNote[msg.sender]) {
            _hasNote[msg.sender] = true;
            unchecked { noteCount += 1; }
        }
        _notes[msg.sender] = note_;
        emit NoteUpdated(msg.sender, note_);
    }

    function getNickname(address user) external view returns (string memory) {
        return _nicknames[user];
    }

    function getNoteOf(address user) external view returns (string memory) {
        return _notes[user];
    }

    function getMyNote() external view returns (string memory) {
        return _notes[msg.sender];
    }
}
