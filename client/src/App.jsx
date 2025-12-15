import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import SocialNetworkABI from './social-network.json'
import './App.css'

const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS

function App() {
  const [account, setAccount] = useState(null)
  const [contract, setContract] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [postContent, setPostContent] = useState("")

  useEffect(() => {
    loadBlockchainData()
  }, [])

  const loadBlockchainData = async () => {
    if (window.ethereum) {
      // 1. Connect Metamask
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      setAccount(accounts[0])

      // 2. Connect to Contract
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const socialNetwork = new ethers.Contract(contractAddress, SocialNetworkABI.abi, signer)
      setContract(socialNetwork)

      // 3. Load Posts
      const postCount = await socialNetwork.postCount()
      let loadedPosts = []
      for (let i = 1; i <= postCount; i++) {
        const post = await socialNetwork.posts(i)
        loadedPosts.push(post)
      }
      setPosts(loadedPosts)
      setLoading(false)
    } else {
      alert("Please install Metamask!")
    }
  }

  const createPost = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const tx = await contract.createPost(postContent)
      await tx.wait() // Wait for block verification
      window.location.reload() // Reload to see new post
    } catch (error) {
      console.error(error)
      setLoading(false)
    }
  }

  const tipPost = async (id) => {
    setLoading(true)
    try {
      // Send 0.1 ETH
      const tx = await contract.tipPost(id, { value: ethers.parseEther("0.1") })
      await tx.wait()
      window.location.reload()
    } catch (error) {
      console.error(error)
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <h1>Decentralized Social Network</h1>
      <p>Connected Account: {account}</p>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div>
          {/* CREATE POST FORM */}
          <form onSubmit={createPost}>
            <input
              type="text"
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="What's on your mind?"
              required
            />
            <button type="submit">Post</button>
          </form>

          <hr />

          {/* NEWS FEED */}
          {posts.map((post) => (
            <div key={post.id} className="card">
              <p>{post.content}</p>
              <small>Author: {post.author}</small>
              <br />
              <small>Tips: {ethers.formatEther(post.tipAmount)} ETH</small>
              <button onClick={() => tipPost(post.id)}>Tip 0.1 ETH</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default App