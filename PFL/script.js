// =========================================================
// Variables y Utilidades
// =========================================================
let allPosts = [];
const postsPerPage = 10;
let currentPage = 1;

const postsListElement = document.getElementById('posts-list');
const paginationControlsElement = document.getElementById('pagination-controls');

function getQueryParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// =========================================================
// LÓGICA DE VISTA PRINCIPAL (index.html)
// =========================================================

async function fetchAllPosts() {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts');
        allPosts = await response.json();
        renderPage(currentPage);
    } catch (error) {
        console.error('Error al cargar las publicaciones:', error);
        if (postsListElement) {
            postsListElement.innerHTML = '<li>Error al cargar las publicaciones.</li>';
        }
    }
}

function renderPage(page) {
    if (!postsListElement) return;

    const startIndex = (page - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    const postsToShow = allPosts.slice(startIndex, endIndex);

    postsListElement.innerHTML = '';

    postsToShow.forEach(post => {
        const listItem = document.createElement('li');
        const link = document.createElement('a');
        link.href = `detalle.html?id=${post.id}`;
        link.textContent = `${post.id}. ${post.title}`;

        listItem.appendChild(link);
        postsListElement.appendChild(listItem);
    });

    currentPage = page;
    renderPaginationControls();
}

function renderPaginationControls() {
    if (!paginationControlsElement) return;

    paginationControlsElement.innerHTML = '';
    const totalPages = Math.ceil(allPosts.length / postsPerPage);

    for (let i = 1; i <= totalPages; i++) {
        const button = document.createElement('button');
        button.textContent = i;

        if (i === currentPage) {
            button.classList.add('active');
        }

        button.addEventListener('click', () => {
            renderPage(i);
        });

        paginationControlsElement.appendChild(button);
    }
}


// =========================================================
// LÓGICA DE VISTA DE DETALLE (detalle.html)
// =========================================================

async function loadPostDetail() {
    const postId = getQueryParameter('id');
    const detailContainer = document.getElementById('post-detail');

    if (!postId) {
        if (detailContainer) {
            detailContainer.innerHTML = '<h2>Error: No se encontró el ID de la publicación.</h2>';
        }
        return;
    }

    try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${postId}`);
        const post = await response.json();

        let htmlContent = `
            <h2>${post.title}</h2>
            <p><strong>ID de Usuario:</strong> ${post.userId}</p>
            <p><strong>ID de Post:</strong> ${post.id}</p>
            
            <div class="post-body">
                <h3>Contenido del Post:</h3>
                <p>${post.body.replace(/\n/g, '<br>')}</p>
            </div>

            <hr>

            <a href="comentarios.html?id=${post.id}" class="button-link">Ver Comentarios de esta Publicación</a>
        `;

        if (detailContainer) {
            detailContainer.innerHTML = htmlContent;
        }

    } catch (error) {
        console.error('Error al cargar el detalle de la publicación:', error);
        if (detailContainer) {
            detailContainer.innerHTML = '<h2>No se pudo cargar el detalle del post.</h2>';
        }
    }
}


// =========================================================
// LÓGICA DE VISTA DE COMENTARIOS (comentarios.html)
// =========================================================

async function loadComments() {
    const postId = getQueryParameter('id');
    const commentsListElement = document.getElementById('comments-list');
    const commentsTitleElement = document.getElementById('comments-title');

    if (!postId) {
        if (commentsListElement) {
            commentsListElement.innerHTML = '<h2>Error: No se encontró el ID de la publicación.</h2>';
        }
        return;
    }

    if (commentsTitleElement) {
        commentsTitleElement.textContent = `Comentarios para la Publicación #${postId}`;
    }

    try {
        const url = `https://jsonplaceholder.typicode.com/posts/${postId}/comments`;
        const response = await fetch(url);
        const comments = await response.json();

        let htmlContent = '';
        if (comments.length === 0) {
            htmlContent = '<p>No hay comentarios para esta publicación.</p>';
        } else {
            comments.forEach(comment => {
                htmlContent += `
                    <div class="comment">
                        <p class="comment-email">?? <strong>${comment.email}</strong> dice:</p>
                        <div class="comment-body">${comment.body.replace(/\n/g, '<br>')}</div>
                    </div>
                    <hr>
                `;
            });
        }

        if (commentsListElement) {
            commentsListElement.innerHTML = htmlContent;
        }

    } catch (error) {
        console.error('Error al cargar los comentarios:', error);
        if (commentsListElement) {
            commentsListElement.innerHTML = '<h2>No se pudo cargar los comentarios.</h2>';
        }
    }
}


// =========================================================
// INICIALIZACIÓN (Lógica de "Rutas")
// =========================================================

function initializeApp() {
    // Obtiene el nombre del archivo cargado (ej: 'index.html', 'detalle.html')
    const page = window.location.pathname.split('/').pop();

    if (page === 'index.html' || page === '') {
        fetchAllPosts();
    } else if (page === 'detalle.html') {
        loadPostDetail();
    } else if (page === 'comentarios.html') {
        loadComments();
    }
}

initializeApp();
