// Импортируем функцию получения книг
import { generateBooks } from './scripts/bookGenerator.js';

// Массив всех книг
let books = [];

// Находим элементы на странице
const tableBody = document.getElementById('table-body'); // Тело таблицы
const countEl = document.getElementById('count'); // Счётчик книг
const searchInput = document.getElementById('search'); // Поле поиска
const form = document.getElementById('book-form'); // Форма
const bookIdInput = document.getElementById('book-id'); // Скрытое поле ID

// Загрузка JSON
async function loadBooks() {
    try {
        // Получаем книги из API
        books = await generateBooks(10);
        // Показываем книги в таблице
        render();
    } catch (error) {
        // Если ошибка - показываем сообщение
        console.error("Ошибка при загрузке книг:", error);
        alert('Книги загрузить не удалось');
    }
}

// Функция отображения книг в таблице
function render() {
    // Очищаем таблицу
    tableBody.innerHTML = '';
    
    // Получаем текст поиска
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    // Фильтруем книги по поиску
    const filtered = books.filter(book => 
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm)
    );
    
    // Для каждой книги создаём строку
    filtered.forEach(book => {
        const row = document.createElement('tr');
        
        // Сохраняем ID книги
        row.dataset.id = book.id;
        
        // Заполняем строку данными
        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.genre || ''}</td>
            <td>${book.year || ''}</td>
            <td>${book.rating || ''}</td>
            <td>
                <button class="edit">Редактировать</button>
                <button class="delete">Удалить</button>
            </td>
        `;
        
        // Добавляем строку в таблицу
        tableBody.appendChild(row);
    });
    
    // Обновляем счётчик
    countEl.textContent = filtered.length;
}

// Когда пользователь вводит текст - фильтруем книги
searchInput.addEventListener('input', render);

// Обработка кликов в таблице (делегирование событий)
tableBody.addEventListener('click', (e) => {
    // Находим строку, где был клик
    const row = e.target.closest('tr');
    if (!row) return;
    
    // Получаем ID книги из строки
    const id = row.dataset.id;
    
    // Если нажали кнопку Удалить
    if (e.target.classList.contains('delete')) {
        // Спрашиваем подтверждение
        if (confirm('Удалить книгу?')) {
            // Удаляем книгу из массива
            books = books.filter(book => book.id !== id);
            // Обновляем таблицу
            render();
        }
    }
    
    // Если нажали кнопку Редактировать
    if (e.target.classList.contains('edit')) {
        // Находим книгу по ID
        const book = books.find(book => book.id === id);
        if (!book) return;
        
        // Заполняем форму данными книги
        fillForm(book);
    }
});

// Функция заполнения формы данными книги
function fillForm(book) {
    // Заполняем все поля формы
    document.querySelector('[name="title"]').value = book.title || '';
    document.querySelector('[name="author"]').value = book.author || '';
    document.querySelector('[name="genre"]').value = book.genre || '';
    document.querySelector('[name="year"]').value = book.year || '';
    document.querySelector('[name="rating"]').value = book.rating || '';
    bookIdInput.value = book.id; // Сохраняем ID для обновления
}

// Обработка отправки формы
form.addEventListener('submit', (e) => {
    // Отменяем стандартную отправку
    e.preventDefault();
    
    // Собираем данные из формы
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Обрабатываем данные
    const bookData = {
        id: data.id || crypto.randomUUID(), // Новый или старый ID
        title: data.title.trim(),
        author: data.author.trim(),
        genre: data.genre || null,
        year: data.year ? parseInt(data.year) : null,
        rating: data.rating ? parseFloat(data.rating) : null
    };
    
    // Если есть ID - обновляем книгу
    if (data.id) {
        const index = books.findIndex(b => b.id === data.id);
        if (index !== -1) {
            books[index] = bookData;
        }
    } else {
        // Если нет ID - добавляем новую книгу
        books.push(bookData);
    }
    
    // Очищаем форму
    form.reset();
    bookIdInput.value = '';
    
    // Обновляем таблицу
    render();
});

// Кнопка экспорта в JSON
document.getElementById('export').addEventListener('click', () => {
    // Преобразуем массив книг в JSON строку
    const json = JSON.stringify(books, null, 2);
    
    // Создаём файл для скачивания
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    // Создаём ссылку для скачивания
    const a = document.createElement('a');
    a.href = url;
    a.download = 'books.json';
    
    // Кликаем по ссылке (скачиваем файл)
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // Очищаем память
    URL.revokeObjectURL(url);
});

// Кнопка перезагрузки книг
document.getElementById('reload').addEventListener('click', loadBooks);

// Загружаем книги при запуске
loadBooks();