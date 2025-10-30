import { ALL_CONTENT_QUERY, buildQueryUrl, buildImageUrl } from './Sanity.js'; 

// --- FUNÇÃO PRINCIPAL DE BUSCA E RENDERIZAÇÃO ---
async function fetchAndRenderAllContent() {
    const url = buildQueryUrl(ALL_CONTENT_QUERY);

    try {
        const response = await fetch(url);
        const data = await response.json();
        const content = data.result; 
        
        // RENDERIZAÇÃO DE CURSOS
        if (content.cursos) {
            renderCursos(content.cursos);
        }

        // RENDERIZAÇÃO DE METODOLOGIA
        if (content.metodologia) {
            renderMetodologia(content.metodologia);
        }
        
        // RENDERIZAÇÃO DE FEEDBACKS (Depoimentos)
        if (content.feedbacks) {
            renderFeedbacks(content.feedbacks);
        }
        
        // a inicialização do carrossel precisa ser aqui:
        initializeCarousel("metodologiaTrack", ".metodologia-slide", ".metodologia-controls", "metodologia-dot");

    } catch (error) {
        console.error('Erro ao buscar dados do Sanity:', error);
    }
}

// --- FUNÇÕES DE RENDERIZAÇÃO ---

function renderCursos(cursos) {
    const container = document.getElementById('cursosTrack'); // Ajuste o ID do container no seu index.html
    if (!container) return;

    cursos.forEach(curso => {
        // Usa a função corrigida para gerar a URL da imagem
        const imageUrl = buildImageUrl(curso.imagemRef, 600); 

        const card = document.createElement('div');
        card.classList.add('curso-card', 'reveal'); 
        
        // O HTML deve refletir a estrutura que você usa no seu style.css
        card.innerHTML = `
            <img src="${imageUrl}" alt="Imagem do curso ${curso.nome}">
            <h3>${curso.nome}</h3>
            <p class="duracao">Duração: ${curso.duracao} horas</p>
            <span class="nivel-tag">${curso.nivel}</span>
            <a href="#" class="btn btn-primary js-open-matricula">Quero fazer</a>
        `;
        container.appendChild(card);
    });
}

function renderMetodologia(metodologia) {
    
    const img1 = document.getElementById('metodologia-imagem-1');
    const img2 = document.getElementById('metodologia-imagem-2');
    
    if (img1 && metodologia.metodologiaImagem1Ref) {
        img1.src = buildImageUrl(metodologia.metodologiaImagem1Ref, 800);
    }
    
    if (img2 && metodologia.metodologiaImagem2Ref) {
        img2.src = buildImageUrl(metodologia.metodologiaImagem2Ref, 800);
    }
    
    const track = document.getElementById('metodologiaTrack');
    if (track) {
    }
}

function renderFeedbacks(feedbacks) {
    const track = document.getElementById('tsTrack'); // ID do carrossel de depoimentos no index.html
    if (!track) return;

    // Limpa o conteúdo estático e adiciona os novos slides
    track.innerHTML = ''; 

    feedbacks.forEach(feedback => {
        // Se você tiver 3 depoimentos por documento:
        [feedback.depoimento, feedback.depoimento2, feedback.depoimento3].forEach(depoimento => {
            if (depoimento) {
                const item = document.createElement('li');
                item.classList.add('ts-item');
                item.innerHTML = `
                    <p>${depoimento}</p>
                    `;
                track.appendChild(item);
            }
        });
    });
    
    // Inicializa o carrossel de depoimentos
    initializeCarousel("tsTrack", ".ts-item", ".ts-controls", "dot");
}

// Chame a função principal quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', fetchAndRenderAllContent);



document.getElementById("year").textContent = new Date().getFullYear();

const hamb = document.getElementById("hamb");
const mobileMenu = document.getElementById("mobileMenu");

hamb.addEventListener("click", () => {
  mobileMenu.classList.toggle("active");
  
  document.body.classList.toggle("no-scroll");
});

// Fecha o menu mobile ao clicar em um link
document.querySelectorAll(".mobile-link").forEach(link => {
  link.addEventListener("click", () => {
    mobileMenu.classList.remove("active");
    document.body.classList.remove("no-scroll");
  });
});

/**
 * Função genérica para inicializar um carrossel com reinício do timer.
 * @param {string} trackId - O ID do elemento 'track' do carrossel.
 * @param {string} slideSelector - O seletor CSS para os slides dentro do track.
 * @param {string} controlsContainerSelector - O seletor CSS para o contêiner dos botões.
 * @param {string} dotClass - A classe CSS para os botões de navegação (dots).
 */
function initializeCarousel(trackId, slideSelector, controlsContainerSelector, dotClass) {
  const track = document.getElementById(trackId);
  if (!track) return;

  const slides = track.querySelectorAll(slideSelector);
  const controlsContainer = document.querySelector(controlsContainerSelector);
  let currentIndex = 0;
  let intervalId = null;

  if (slides.length <= 1) return; // Não inicializa o carrossel se tiver 1 ou 0 slides

  // Cria os dots dinamicamente
  if (controlsContainer) {
    controlsContainer.innerHTML = ''; // Limpa para evitar duplicatas
    for (let i = 0; i < slides.length; i++) {
      const dot = document.createElement("button");
      dot.classList.add(dotClass);
      if (i === 0) dot.classList.add("active");
      dot.addEventListener("click", () => {
        showSlide(i);
        resetInterval(); // Reinicia o timer ao clicar
      });
      controlsContainer.appendChild(dot);
    }
  }

  const dots = controlsContainer ? controlsContainer.querySelectorAll(`.${dotClass}`) : [];

  function showSlide(i) {
    currentIndex = i;
    track.style.transform = `translateX(-${i * 100}%)`;
    if (dots.length > 0) {
      dots.forEach(d => d.classList.remove("active"));
      dots[i].classList.add("active");
    }
  }

  function startInterval() {
    intervalId = setInterval(() => {
      currentIndex = (currentIndex + 1) % slides.length;
      showSlide(currentIndex);
    }, 5000);
  }

  function resetInterval() {
    clearInterval(intervalId);
    startInterval();
  }

  startInterval(); // Inicia o carrossel automático
}


document.querySelectorAll(".faq-item").forEach(item => {
  item.addEventListener("click", () => {
    item.classList.toggle("active");
  });
});

const reveals = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
reveals.forEach(r => observer.observe(r));

// Lógica do Modal de Matrícula
const openModalBtns = document.querySelectorAll(".js-open-matricula");
const closeModalBtn = document.getElementById("closeModalBtn");
const matriculaOverlay = document.getElementById("matriculaOverlay");

function openModal(e) {
  e.preventDefault();
  matriculaOverlay.classList.add("active");
  document.body.classList.add("no-scroll");
}

function closeModal() {
  matriculaOverlay.classList.remove("active");
  document.body.classList.remove("no-scroll");
}

openModalBtns.forEach(btn => btn.addEventListener("click", openModal));
closeModalBtn.addEventListener("click", closeModal);
// Fecha o modal se clicar fora da área do formulário
matriculaOverlay.addEventListener("click", (e) => { if (e.target === matriculaOverlay) closeModal(); });