const viewer = document.querySelector('#viewer');
const slideContent = document.querySelector('#slide-content');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const select = document.querySelector('#slide-select');
const slideStatus = document.querySelector('#slide-status');
const progress = document.querySelector('#slide-progress');
const readingButton = document.querySelector('#reading');
const fullscreenButton = document.querySelector('#fullscreen');
const chapters = [...document.querySelectorAll('.chapters a')];
const imageDialog = document.querySelector('#image-dialog');
const largeImage = document.querySelector('#image-dialog-content');
let current = 0;
let reading = false;

for (const [index, slide] of slides.entries()) {
  select.add(new Option(String(index + 1), index));
  select.options[index].label = (index + 1) + ' — ' + slide.title;
}
document.querySelector('.slide-total').textContent = '/ ' + slides.length;
progress.max = slides.length;

function slideMarkup(slide, index) {
  const overview = slide.intro ? '<p class="slide-intro">' + slide.intro + '</p>' : '';
  const content = slide.prompt ? reveal(slide.prompt, slide.body) : slide.body;
  return '<article class="slide' + (index === 0 ? ' cover' : '') + '" id="slide-' + (index + 1) + '">' +
    '<p class="slide-label">Слайд ' + (index + 1) + ' из ' + slides.length + '</p>' +
    '<h3>' + slide.title + '</h3>' + overview + content + '</article>';
}

function slideFromHash(hash) {
  const match = /^#slide-([1-9]\d*)$/.exec(hash);
  return match && Number(match[1]) <= slides.length ? Number(match[1]) - 1 : null;
}

function renderSlide() {
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  select.value = String(current);
  progress.value = current + 1;
  slideStatus.textContent = reading ? 'Режим чтения всех слайдов' :
    'Слайд ' + (current + 1) + ' из ' + slides.length + '. ' + slides[current].title;
  chapters.forEach((chapter, index) => {
    const start = slideFromHash(chapter.hash);
    const end = index + 1 < chapters.length ? slideFromHash(chapters[index + 1].hash) : slides.length;
    if (current >= start && current < end) chapter.setAttribute('aria-current', 'location');
    else chapter.removeAttribute('aria-current');
  });
  if (!reading) slideContent.innerHTML = slideMarkup(slides[current], current);
}

function showSlide(index, writeHash = false) {
  if (index < 0 || index >= slides.length) return;
  current = index;
  renderSlide();
  if (writeHash) history.replaceState(null, '', '#slide-' + (current + 1));
  if (reading || document.fullscreenElement === viewer) {
    document.getElementById('slide-' + (current + 1)).scrollIntoView({ block: 'nearest' });
  }
}

function syncHash() {
  const index = slideFromHash(location.hash);
  if (index !== null) showSlide(index);
}
previous.addEventListener('click', () => showSlide(current - 1, true));
next.addEventListener('click', () => showSlide(current + 1, true));
select.addEventListener('change', () => showSlide(Number(select.value), true));
viewer.addEventListener('keydown', event => {
  if (reading || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest('select, input, textarea, [contenteditable]') || imageDialog.open) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showSlide(current + (event.key === 'ArrowLeft' ? -1 : 1), true);
  }
});
for (const chapter of chapters) {
  chapter.addEventListener('click', event => {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    history.pushState(null, '', chapter.hash);
    syncHash();
    if (!reading && matchMedia('(max-width: 650px)').matches) viewer.scrollIntoView({block: 'start'});
  });
}
window.addEventListener('hashchange', syncHash);
window.addEventListener('popstate', syncHash);

readingButton.addEventListener('click', () => {
  reading = !reading;
  readingButton.setAttribute('aria-pressed', reading);
  readingButton.textContent = reading ? 'По слайдам' : 'Читать всё';
  document.querySelector('.slide-controls').hidden = reading;
  progress.hidden = reading;
  if (reading) slideContent.innerHTML = slides.map(slideMarkup).join('');
  renderSlide();
});

if (document.fullscreenEnabled && viewer.requestFullscreen) {
  fullscreenButton.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await viewer.requestFullscreen();
    } catch {
      slideStatus.textContent = 'Полноэкранный режим недоступен в этом браузере.';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreenButton.textContent = document.fullscreenElement === viewer ? 'Выйти из полноэкранного режима' : 'На весь экран';
  });
} else {
  fullscreenButton.hidden = true;
}

slideContent.addEventListener('click', event => {
  const button = event.target.closest('.image-zoom');
  if (!button) return;
  const image = button.querySelector('img');
  largeImage.src = image.src;
  largeImage.alt = image.alt;
  imageDialog.showModal();
});

current = slideFromHash(location.hash) ?? 0;
renderSlide();
document.querySelector('#homework-steps').innerHTML = homeworkSteps.map(step => '<li>' + step + '</li>').join('');

const output = document.querySelector('#terminal-output');
const terminalForm = document.querySelector('#terminal-form');
const commandInput = document.querySelector('#command');
const commandChoices = document.querySelector('#command-choices');
const fileEdit = document.querySelector('#edit-file');
const labStatus = document.querySelector('#lab-status');
const labSteps = [...document.querySelectorAll('#lab-steps li')];
const initialOutput = output.textContent;
let initialized = false;
let workingVersion = 0;
let stagedVersion = null;
let commits = [];
let reviewed = false;

function writeTerminal(command, reply) {
  output.append(document.createTextNode('\n\n$ ' + command + '\n' + reply));
  output.scrollTop = output.scrollHeight;
}

function updateLab() {
  const finishedSteps = [initialized, commits.length > 0, commits.length > 1, reviewed];
  labSteps.forEach((item, index) => { item.dataset.done = finishedSteps[index]; });
  labStatus.textContent = reviewed ? 'Готово: оба коммита сохранены, история просмотрена.' : '';
  fileEdit.disabled = commits.length === 0;
  const suggested = initialized ? [
    'git status', 'git add main.txt',
    commits.length === 0 ? 'git commit -m "initial commit"' : 'git commit -m "edit main.txt"',
    'git show', 'git log --oneline'
  ] : ['git --version', 'git config --list', 'git init -b main'];
  commandChoices.replaceChildren(...suggested.map(command => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = command;
    button.addEventListener('click', () => {
      commandInput.value = command;
      commandInput.focus();
    });
    return button;
  }));
}

function simulate(command) {
  if (command === 'git --version') return 'git version 2.45.0 (симуляция)';
  if (command === 'git config --list') return 'user.name=Имя Фамилия\nuser.email=name@example.com';
  if (command === 'git init -b main') {
    if (initialized) return 'Учебный репозиторий уже создан.';
    initialized = true;
    return 'Создан учебный репозиторий с веткой main.';
  }
  if (!initialized) return 'Сначала создайте репозиторий: git init -b main';
  const last = commits.at(-1);
  if (command === 'git status --short') {
    if (!last && stagedVersion === null) return '?? main.txt';
    const index = stagedVersion === null ? ' ' : last ? 'M' : 'A';
    const worktree = workingVersion === (stagedVersion ?? last?.version) ? ' ' : 'M';
    return index === ' ' && worktree === ' ' ? '(нет изменений)' : index + worktree + ' main.txt';
  }
  if (command === 'git status') {
    if (!last && stagedVersion === null) return 'On branch main\nUntracked files:\n  main.txt';
    const messages = ['On branch main'];
    if (stagedVersion !== null) {
      messages.push('Changes to be committed:\n  ' + (last ? 'modified: main.txt' : 'new file: main.txt'));
    }
    const indexedVersion = stagedVersion ?? last?.version;
    if (workingVersion !== indexedVersion) messages.push('Changes not staged for commit:\n  modified: main.txt');
    return messages.length > 1 ? messages.join('\n') : 'On branch main\nnothing to commit, working tree clean';
  }
  if (command === 'git add main.txt' || command === 'git add .') {
    stagedVersion = last?.version === workingVersion ? null : workingVersion;
    return stagedVersion === null ? 'Изменений для добавления нет.' : 'Текущая версия main.txt в индексе.';
  }
  const commit = /^git commit -m (?:"([^"]+)"|'([^']+)')$/.exec(command);
  if (commit) {
    if (stagedVersion === null) return 'Индекс пуст. Проверьте git status, затем выполните git add main.txt.';
    const id = (0x4a2d96e + commits.length * 0x9fe5b).toString(16);
    const message = (commit[1] ?? commit[2]).trim();
    if (!message) return 'Укажите непустое сообщение коммита.';
    commits.push({ id, message, version: stagedVersion });
    stagedVersion = null;
    return '[main ' + id + '] ' + message + '\n 1 file changed: main.txt';
  }
  if (command === 'git log --oneline') {
    reviewed = commits.length >= 2;
    return last ? commits.slice().reverse().map(entry => entry.id + ' ' + entry.message).join('\n') :
      'В ветке main пока нет коммитов.';
  }
  if (command === 'git show') {
    if (!last) return 'В ветке main пока нет коммитов.';
    const line = version => version === 0 ? 'Привет, мир!' : 'Привет, Git! Версия ' + version;
    const before = commits.at(-2);
    return 'commit ' + last.id + '\n\n    ' + last.message + '\n\n' +
      '--- ' + (before ? 'a/main.txt\n' : '/dev/null\n') + '+++ b/main.txt\n' +
      (before ? '-' + line(before.version) + '\n' : '') + '+' + line(last.version);
  }
  return 'Команда недоступна в тренажёре. Выберите один из вариантов под терминалом.';
}

terminalForm.addEventListener('submit', event => {
  event.preventDefault();
  const command = commandInput.value.trim();
  if (!command) return;
  writeTerminal(command, simulate(command));
  commandInput.value = '';
  updateLab();
  commandInput.focus();
});
fileEdit.addEventListener('click', () => {
  workingVersion += 1;
  output.append(document.createTextNode('\n\nФайл main.txt изменён в рабочей папке.'));
  output.scrollTop = output.scrollHeight;
});
document.querySelector('#reset-lab').addEventListener('click', () => {
  initialized = false;
  workingVersion = 0;
  stagedVersion = null;
  commits = [];
  reviewed = false;
  output.textContent = initialOutput;
  commandInput.value = '';
  updateLab();
});
updateLab();

const quiz = document.querySelector('#quiz-form');
const quizResult = document.querySelector('#quiz-result');
document.querySelector('#quiz-questions').innerHTML = quizQuestions.map((item, index) =>
  '<fieldset><legend>' + item.question + '</legend>' + item.options.map((option, value) =>
    '<label><input required type="radio" name="question-' + index + '" value="' + value + '"><span>' + option + '</span></label>'
  ).join('') + '<p class="feedback" id="feedback-' + index + '" hidden></p></fieldset>'
).join('');

quiz.addEventListener('submit', event => {
  event.preventDefault();
  const answers = new FormData(quiz);
  let score = 0;
  quizQuestions.forEach((item, index) => {
    const isCorrect = answers.get('question-' + index) === String(item.correct);
    if (isCorrect) score += 1;
    const feedback = document.getElementById('feedback-' + index);
    feedback.textContent = (isCorrect ? 'Верно. ' : 'Правильный ответ: ' + item.options[item.correct] + '. ') + item.explanation;
    feedback.hidden = false;
  });
  quizResult.textContent = 'Верных ответов: ' + score + ' из ' + quizQuestions.length + '.';
});
quiz.addEventListener('change', event => {
  quizResult.textContent = '';
  const feedback = event.target.closest('fieldset').querySelector('.feedback');
  feedback.hidden = true;
});
