const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SocialNetwork", function () {
  let socialNetwork;
  let owner, addr1, addr2;

  beforeEach(async function () {
    // Get the ContractFactory and Signers
    [owner, addr1, addr2] = await ethers.getSigners();
    const SocialNetwork = await ethers.getContractFactory("SocialNetwork");
    socialNetwork = await SocialNetwork.deploy();
  });

  describe("Deployment", function () {
    it("Should have the correct name", async function () {
      expect(await socialNetwork.name()).to.equal("Palak's Social Network");
    });
  });

  describe("Posts", function () {
    it("Should create a post", async function () {
      // Create post
      await socialNetwork.createPost("This is my first post");
      const postCount = await socialNetwork.postCount();
      
      // Check count
      expect(postCount).to.equal(1);
      
      // Check data
      const post = await socialNetwork.posts(1);
      expect(post.content).to.equal("This is my first post");
    });

    it("Should allow users to tip posts", async function () {
      // 1. Create post
      await socialNetwork.createPost("Tip me!");
      
      // 2. Track old balance of author (Owner)
      // We use addr1 to tip the owner
      const initialOwnerBalance = await ethers.provider.getBalance(owner.address);

      // 3. Tip the post (Addr1 sends 1 ETH)
      const tipAmount = ethers.parseEther("1.0");
      await socialNetwork.connect(addr1).tipPost(1, { value: tipAmount });

      // 4. Check new balance
      const finalOwnerBalance = await ethers.provider.getBalance(owner.address);
      
      // 5. Verify the balance increased by 1 ETH
      expect(finalOwnerBalance).to.equal(initialOwnerBalance + tipAmount);
    });
  });
});