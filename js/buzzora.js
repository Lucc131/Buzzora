// Dados mock
const mockCommunities = [
  { name: "r/tecnologia", members: "2.1M", avatar: "T", description: "Discussões sobre tecnologia" },
  { name: "r/brasil", members: "890K", avatar: "B", description: "Comunidade brasileira" },
  { name: "r/programacao", members: "456K", avatar: "P", description: "Programação e desenvolvimento" },
  { name: "r/jogos", members: "1.2M", avatar: "J", description: "Games e entretenimento" },
  { name: "r/ciencia", members: "678K", avatar: "C", description: "Ciência e pesquisa" },
  { name: "r/Arus", members: "100", avatar: "A", description: "Para programadores" }
]

const mockPosts = [
  {
    id: 1,
    title: "Nova versão do JavaScript traz recursos incríveis",
    content: "As novas funcionalidades do ES2024 prometem revolucionar o desenvolvimento web...",
    community: "r/tecnologia",
    author: "dev_master",
    time: "2h",
    votes: 1247,
    comments: 89,
    image: "/javascript-code-editor.png",
    type: "text",
  },
  {
    id: 2,
    title: "Como o Brasil está se posicionando na era da IA",
    content: "Análise sobre os investimentos em inteligência artificial no país...",
    community: "r/brasil",
    author: "analista_tech",
    time: "4h",
    votes: 892,
    comments: 156,
    type: "text",
  },
  {
    id: 3,
    title: "Tutorial: Criando uma API REST com Node.js",
    content: "Guia completo para iniciantes sobre como construir APIs modernas...",
    community: "r/programacao",
    author: "code_teacher",
    time: "6h",
    votes: 2341,
    comments: 234,
    image: "/nodejs-api-development.png",
    type: "tutorial",
  },
  {
    id: 4,
    title: "Cyberpunk 2077: Phantom Liberty - Review completo",
    content: "Após anos de updates, o jogo finalmente entrega o que prometeu...",
    community: "r/jogos",
    author: "gamer_pro",
    time: "8h",
    votes: 1876,
    comments: 312,
    image: "/imgs/cyberpunk-phantom-liberty-screenshot.png",
    type: "review",
  },
  {
    id: 5,
    title: "Descoberta revolucionária na física quântica",
    content: "Pesquisadores conseguem teletransportar informação a distâncias recordes...",
    community: "r/ciencia",
    author: "physicist_phd",
    time: "12h",
    votes: 3456,
    comments: 445,
    type: "news",
  },
]

const mockComments = {
  1: [
    {
      id: 1,
      author: "frontend_dev",
      time: "1h",
      content: "Finalmente! Essas funcionalidades vão facilitar muito o desenvolvimento.",
      votes: 45,
      replies: [
        {
          id: 11,
          author: "backend_ninja",
          time: "45min",
          content: "Concordo! Especialmente as melhorias no async/await.",
          votes: 12,
        },
      ],
    },
    {
      id: 2,
      author: "js_enthusiast",
      time: "2h",
      content: "Alguém já testou em produção? Como está a performance?",
      votes: 23,
      replies: [],
    },
  ],
  2: [
    {
      id: 3,
      author: "startup_founder",
      time: "3h",
      content: "O Brasil tem potencial, mas precisa de mais investimento em educação tech.",
      votes: 67,
      replies: [],
    },
  ],
}

// Estado da aplicação
let currentTab = "hot"
let currentView = "card"
const userVotes = {} // Armazena os votos do usuário
let isDarkMode = false

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  initializeApp()
  setupEventListeners()
})

function initializeApp() {
  renderCommunities()
  renderPosts()
  setupTheme()
}

function setupEventListeners() {
  // Tabs do feed
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"))
      e.target.classList.add("active")
      currentTab = e.target.dataset.tab
      renderPosts()
    })
  })

  // Botões de visualização
  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".view-btn").forEach((b) => b.classList.remove("active"))
      e.target.classList.add("active")
      currentView = e.target.dataset.view
      renderPosts()
    })
  })

  // Toggle de tema
  document.getElementById("theme-toggle").addEventListener("click", toggleTheme)

  // Modal de comentários
  document.getElementById("modal-close").addEventListener("click", closeModal)
  document.getElementById("comments-modal").addEventListener("click", (e) => {
    if (e.target.id === "comments-modal") closeModal()
  })

  // Adicionar comentário
  document.getElementById("add-comment").addEventListener("click", addComment)

  // Busca
  document.querySelector(".search-input").addEventListener("input", handleSearch)
}

function renderCommunities() {
  const container = document.getElementById("community-list")
  container.innerHTML = mockCommunities
    .map(
      (community) => `
        <div class="community-item" onclick="filterByCommunity('${community.name}')">
            <div class="community-avatar">${community.avatar}</div>
            <div class="community-info">
                <h4>${community.name}</h4>
                <p>${community.members} membros</p>
            </div>
        </div>
    `,
    )
    .join("")
}

function renderPosts() {
  const container = document.getElementById("post-feed")
  const posts = [...mockPosts]

  // Ordenar posts baseado na tab ativa
  switch (currentTab) {
    case "new":
      posts.sort((a, b) => Number.parseInt(a.time) - Number.parseInt(b.time))
      break
    case "top":
      posts.sort((a, b) => b.votes - a.votes)
      break
    default: // hot
      posts.sort((a, b) => b.votes + b.comments - (a.votes + a.comments))
  }

  container.innerHTML = posts.map((post) => createPostHTML(post)).join("")

  // Adicionar event listeners para os posts
  setupPostEventListeners()
}

function createPostHTML(post) {
  const userVote = userVotes[post.id] || null
  const voteCount = post.votes + (userVote === "up" ? 1 : userVote === "down" ? -1 : 0)

  return `
        <article class="post-card">
            <div class="post-header">
                <div class="post-community">
                    <div class="community-avatar">${post.community.charAt(2).toUpperCase()}</div>
                    <span>${post.community}</span>
                    <span>•</span>
                    <span>u/${post.author}</span>
                </div>
                <div class="post-meta">${post.time}</div>
            </div>
            
            <div class="post-content">
                <h2 class="post-title" onclick="openComments(${post.id})">${post.title}</h2>
                <p class="post-text">${post.content}</p>
                ${post.image ? `<img src="${post.image}" alt="Post image" class="post-image">` : ""}
            </div>
            
            <div class="post-actions">
                <div class="vote-buttons">
                    <button class="vote-btn ${userVote === "up" ? "upvoted" : ""}" onclick="vote(${post.id}, 'up')">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-beer-icon lucide-beer"><path d="M17 11h1a3 3 0 0 1 0 6h-1"/><path d="M9 12v6"/><path d="M13 12v6"/><path d="M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5Z"/><path d="M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8"/></svg>
                    </button>
                    <span class="vote-count">${formatNumber(voteCount)}</span>
                    <button class="vote-btn ${userVote === "down" ? "downvoted" : ""}" onclick="vote(${post.id}, 'down')">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-thumbs-down-icon lucide-thumbs-down"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>
                    </button>
                </div>
                
                <button class="action-btn" onclick="openComments(${post.id})">
                    <i class="fas fa-comment"></i>
                    <span>${post.comments} comentários</span>
                </button>
                
                <button class="action-btn" onclick="sharePost(${post.id})">
                    <i class="fas fa-share"></i>
                    <span>Compartilhar</span>
                </button>
                
                <button class="action-btn" onclick="savePost(${post.id})">
                    <i class="fas fa-bookmark"></i>
                    <span>Salvar</span>
                </button>
            </div>
        </article>
    `
}

function setupPostEventListeners() {
  // Os event listeners são adicionados via onclick nos elementos HTML
  // para simplificar o código e evitar problemas com elementos dinâmicos
}

function vote(postId, voteType) {
  const currentVote = userVotes[postId]

  if (currentVote === voteType) {
    // Remove o voto se clicar no mesmo botão
    delete userVotes[postId]
  } else {
    // Adiciona ou troca o voto
    userVotes[postId] = voteType
  }

  // Re-renderiza os posts para atualizar a UI
  renderPosts()

  // Animação de feedback
  const voteBtn = event.target.closest(".vote-btn")
  voteBtn.style.transform = "scale(1.1)"
  setTimeout(() => {
    voteBtn.style.transform = "scale(1)"
  }, 150)
}

function openComments(postId) {
  const post = mockPosts.find((p) => p.id === postId)
  const comments = mockComments[postId] || []

  // Renderizar post no modal
  document.getElementById("modal-post").innerHTML = createPostHTML(post)

  // Renderizar comentários
  document.getElementById("comments-section").innerHTML = comments.map((comment) => createCommentHTML(comment)).join("")

  // Mostrar modal
  document.getElementById("comments-modal").classList.add("active")
  document.body.style.overflow = "hidden"
}

function createCommentHTML(comment) {
  return `
        <div class="comment-item">
            <div class="comment-header">
                <span class="comment-author">u/${comment.author}</span>
                <span>•</span>
                <span>${comment.time}</span>
            </div>
            <div class="comment-text">${comment.content}</div>
            <div class="comment-actions">
                <div class="vote-buttons">
                    <button class="vote-btn" onclick="voteComment(${comment.id}, 'up')">
                        <i class="fas fa-arrow-up"></i>
                    </button>
                    <span class="vote-count">${comment.votes}</span>
                    <button class="vote-btn" onclick="voteComment(${comment.id}, 'down')">
                        <i class="fas fa-arrow-down"></i>
                    </button>
                </div>
                <button class="action-btn" onclick="replyToComment(${comment.id})">
                    <i class="fas fa-reply"></i>
                    <span>Responder</span>
                </button>
            </div>
            ${comment.replies
      ? comment.replies
        .map(
          (reply) => `
                <div class="comment-item" style="margin-left: 2rem; margin-top: 1rem;">
                    <div class="comment-header">
                        <span class="comment-author">u/${reply.author}</span>
                        <span>•</span>
                        <span>${reply.time}</span>
                    </div>
                    <div class="comment-text">${reply.content}</div>
                    <div class="comment-actions">
                        <div class="vote-buttons">
                            <button class="vote-btn">
                                <i class="fas fa-arrow-up"></i>
                            </button>
                            <span class="vote-count">${reply.votes}</span>
                            <button class="vote-btn">
                                <i class="fas fa-arrow-down"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `,
        )
        .join("")
      : ""
    }
        </div>
    `
}

function closeModal() {
  document.getElementById("comments-modal").classList.remove("active")
  document.body.style.overflow = "auto"
  document.getElementById("comment-input").value = ""
}

function addComment() {
  const input = document.getElementById("comment-input")
  const text = input.value.trim()

  if (!text) return

  // Simular adição de comentário
  const newComment = {
    id: Date.now(),
    author: "usuário123",
    time: "agora",
    content: text,
    votes: 1,
    replies: [],
  }

  // Adicionar ao início da lista de comentários
  const commentsSection = document.getElementById("comments-section")
  commentsSection.insertAdjacentHTML("afterbegin", createCommentHTML(newComment))

  // Limpar input
  input.value = ""

  // Animação de sucesso
  const addBtn = document.getElementById("add-comment")
  addBtn.textContent = "Comentado!"
  addBtn.style.background = "#10b981"
  setTimeout(() => {
    addBtn.textContent = "Comentar"
    addBtn.style.background = ""
  }, 2000)
}

function voteComment(commentId, voteType) {
  // Implementar lógica de votação em comentários
  console.log(`Votando ${voteType} no comentário ${commentId}`)
}

function replyToComment(commentId) {
  // Implementar funcionalidade de resposta
  console.log(`Respondendo ao comentário ${commentId}`)
}

function sharePost(postId) {
  // Simular compartilhamento
  if (navigator.share) {
    navigator.share({
      title: "Post do Reddit Clone",
      url: window.location.href,
    })
  } else {
    // Fallback para copiar URL
    navigator.clipboard.writeText(window.location.href)
    showNotification("Link copiado para a área de transferência!")
  }
}

function savePost(postId) {
  // Simular salvamento
  showNotification("Post salvo!")
}

function filterByCommunity(communityName) {
  // Implementar filtro por comunidade
  console.log(`Filtrando por ${communityName}`)
  showNotification(`Filtrando posts de ${communityName}`)
}

function handleSearch(e) {
  const query = e.target.value.toLowerCase()
  if (query.length < 2) {
    renderPosts()
    return
  }

  // Filtrar posts baseado na busca
  const filteredPosts = mockPosts.filter(
    (post) =>
      post.title.toLowerCase().includes(query) ||
      post.content.toLowerCase().includes(query) ||
      post.community.toLowerCase().includes(query),
  )

  const container = document.getElementById("post-feed")
  container.innerHTML = filteredPosts.map((post) => createPostHTML(post)).join("")
  setupPostEventListeners()
}

function toggleTheme() {
  isDarkMode = !isDarkMode
  document.body.classList.toggle("dark", isDarkMode)

  const themeIcon = document.querySelector("#theme-toggle i")
  themeIcon.className = isDarkMode ? "fas fa-sun" : "fas fa-moon"

  // Salvar preferência
  localStorage.setItem("darkMode", isDarkMode)
}

function setupTheme() {
  // Carregar preferência salva
  const savedTheme = localStorage.getItem("darkMode")
  if (savedTheme === "true") {
    isDarkMode = true
    document.body.classList.add("dark")
    document.querySelector("#theme-toggle i").className = "fas fa-sun"
  }
}

function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M"
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K"
  }
  return num.toString()
}

function showNotification(message) {
  // Criar notificação simples
  const notification = document.createElement("div")
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: var(--radius);
        box-shadow: var(--shadow-lg);
        z-index: 1001;
        animation: fadeIn 0.3s ease;
    `
  notification.textContent = message

  document.body.appendChild(notification)

  setTimeout(() => {
    notification.remove()
  }, 3000)
}

// Adicionar alguns event listeners globais
document.addEventListener("keydown", (e) => {
  // Fechar modal com ESC
  if (e.key === "Escape") {
    closeModal()
  }
})

// Lazy loading para imagens
document.addEventListener("scroll", () => {
  const images = document.querySelectorAll("img[data-src]")
  images.forEach((img) => {
    if (img.getBoundingClientRect().top < window.innerHeight) {
      img.src = img.dataset.src
      img.removeAttribute("data-src")
    }
  })
})

//User menu flowa
const toggle = document.getElementById('userMenuToggle');
const dropdown = document.getElementById('userDropdown');

document.addEventListener('click', function (e) {
  const isClickInside = toggle.contains(e.target);
  const isDropdown = dropdown.contains(e.target);

  if (isClickInside) {
    dropdown.classList.toggle('show');
  } else if (!isDropdown) {
    dropdown.classList.remove('show');
  }
});


//abrir área de login

const loginOverlay = document.getElementById('loginOverlay');
const loginContainer = document.getElementById('loginContainer');

function sessionPlace() {
  loginOverlay.classList.add('active');
  document.getElementById('email').focus();
}

loginOverlay.addEventListener('click', (e) => {
  if (!loginContainer.contains(e.target)) {
    loginOverlay.classList.remove('active');
  }
});

loginContainer.addEventListener('click', (e) => {
  e.stopPropagation();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && loginOverlay.classList.contains('active')) {
    loginOverlay.classList.remove('active');
  }
});
