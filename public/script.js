let token = localStorage.getItem('token');
let userId = Number(localStorage.getItem('userId'));
let username = localStorage.getItem('username');

const authSection = document.getElementById('auth-section');
const postFormSection = document.getElementById('post-form-section');
const userInfo = document.getElementById('user-info');
const userName = document.getElementById('user-name');
const logoutButton = document.getElementById('logout-button');
const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const postForm = document.getElementById('post-form');
const postsBox = document.getElementById('posts');

async function request(url, method, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  const response = await fetch(url, {
    method: method,
    headers: headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return true;
  }

  const data = await response.json();

  if (!response.ok) {
    if (Array.isArray(data.message)) {
      alert(data.message.join('\n'));
    } else {
      alert(data.message);
    }
    return null;
  }

  return data;
}

function createElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) {
    element.className = className;
  }
  return element;
}

function showScreen() {
  if (token) {
    authSection.hidden = true;
    postFormSection.hidden = false;
    userInfo.hidden = false;
    userName.textContent = username;
  } else {
    authSection.hidden = false;
    postFormSection.hidden = true;
    userInfo.hidden = true;
  }
}

function buildComment(comment) {
  const box = createElement('div', '', 'comment');
  const text = createElement('p', comment.author.username + ': ' + comment.text);
  box.append(text);

  if (comment.author.id === userId) {
    const deleteButton = createElement('button', 'Удалить', 'danger');
    deleteButton.onclick = async function () {
      await request('/comments/' + comment.id, 'DELETE');
      loadPosts();
    };
    box.append(deleteButton);
  }

  return box;
}

async function buildPost(post) {
  const box = createElement('article', '', 'post');
  const title = createElement('h3', post.title);
  const date = new Date(post.createdAt).toLocaleString();
  const meta = createElement('p', 'Автор: ' + post.author.username + ', ' + date, 'meta');
  const content = createElement('p', post.content);
  box.append(title, meta, content);

  if (post.author.id === userId) {
    const buttons = createElement('div', '', 'post-buttons');

    const editButton = createElement('button', 'Изменить');
    editButton.onclick = function () {
      editPost(post);
    };

    const deleteButton = createElement('button', 'Удалить', 'danger');
    deleteButton.onclick = function () {
      deletePost(post.id);
    };

    buttons.append(editButton, deleteButton);
    box.append(buttons);
  }

  const comments = await request('/posts/' + post.id + '/comments', 'GET');
  const commentsBox = createElement('div', '', 'comments');
  commentsBox.append(createElement('strong', 'Комментарии (' + comments.length + ')'));
  for (const comment of comments) {
    commentsBox.append(buildComment(comment));
  }
  box.append(commentsBox);

  if (token) {
    const form = document.createElement('form');
    form.className = 'comment-form';

    const input = document.createElement('input');
    input.placeholder = 'Ваш комментарий';
    input.required = true;

    const button = createElement('button', 'Отправить');

    form.append(input, button);
    form.onsubmit = async function (event) {
      event.preventDefault();
      const result = await request('/posts/' + post.id + '/comments', 'POST', {
        text: input.value,
      });
      if (result) {
        loadPosts();
      }
    };
    box.append(form);
  }

  return box;
}

async function loadPosts() {
  const posts = await request('/posts', 'GET');
  postsBox.innerHTML = '';

  if (posts.length === 0) {
    postsBox.append(createElement('p', 'Постов пока нет'));
    return;
  }

  for (const post of posts) {
    const box = await buildPost(post);
    postsBox.append(box);
  }
}

async function editPost(post) {
  const title = prompt('Новый заголовок', post.title);
  if (title === null) {
    return;
  }

  const content = prompt('Новый текст', post.content);
  if (content === null) {
    return;
  }

  const result = await request('/posts/' + post.id, 'PATCH', {
    title: title,
    content: content,
  });
  if (result) {
    loadPosts();
  }
}

async function deletePost(id) {
  if (!confirm('Удалить пост?')) {
    return;
  }
  await request('/posts/' + id, 'DELETE');
  loadPosts();
}

registerForm.onsubmit = async function (event) {
  event.preventDefault();

  const result = await request('/auth/register', 'POST', {
    email: registerForm.elements.email.value,
    username: registerForm.elements.username.value,
    password: registerForm.elements.password.value,
  });

  if (result) {
    alert('Регистрация прошла успешно, теперь войдите');
    registerForm.reset();
  }
};

loginForm.onsubmit = async function (event) {
  event.preventDefault();

  const result = await request('/auth/login', 'POST', {
    email: loginForm.elements.email.value,
    password: loginForm.elements.password.value,
  });

  if (result) {
    token = result.accessToken;
    userId = result.user.id;
    username = result.user.username;
    localStorage.setItem('token', token);
    localStorage.setItem('userId', userId);
    localStorage.setItem('username', username);
    loginForm.reset();
    showScreen();
    loadPosts();
  }
};

postForm.onsubmit = async function (event) {
  event.preventDefault();

  const result = await request('/posts', 'POST', {
    title: postForm.elements.title.value,
    content: postForm.elements.content.value,
  });

  if (result) {
    postForm.reset();
    loadPosts();
  }
};

logoutButton.onclick = function () {
  localStorage.clear();
  token = null;
  userId = 0;
  username = null;
  showScreen();
  loadPosts();
};

showScreen();
loadPosts();
