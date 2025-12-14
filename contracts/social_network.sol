// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

contract SocialNetwork {
    string public name;
    uint256 public postCount = 0;

    struct Post {
        uint256 id;
        string content;
        uint256 tipAmount;
        address payable author;
    }

    event PostCreated(
        uint256 id,
        string content,
        uint256 tipAmount,
        address payable author
    );

    event PostTipped(
        uint256 id,
        string content,
        uint256 tipAmount,
        address payable author
    );

    mapping(uint256 => Post) public posts;

    constructor() {
        name = "Palak's Social Network";
    }

    function createPost(string memory _content) public {
        // Validation
        require(bytes(_content).length > 0, "Content cannot be empty");

        postCount++;
        
        // Add post to blockchain
        posts[postCount] = Post(postCount, _content, 0, payable(msg.sender));
        
        // Trigger event
        emit PostCreated(postCount, _content, 0, payable(msg.sender));
    }

    function tipPost(uint256 _id) public payable {
        require(_id > 0 && _id <= postCount, "Post does not exist");
        
        // Fetch the post
        Post memory _post = posts[_id];
        address payable _author = _post.author;
        
        // Pay the author (Send Ether)
        (bool sent, ) = _author.call{value: msg.value}("");
        require(sent, "Failed to send Ether");

        // Update the tip amount
        _post.tipAmount = _post.tipAmount + msg.value;
        
        // Update the blockchain mapping
        posts[_id] = _post;
        
        emit PostTipped(_id, _post.content, _post.tipAmount, _author);
    }
}