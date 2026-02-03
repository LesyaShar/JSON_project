const SUBJECTS = [
    "fantasy", 
    "science_fiction", 
    "romance",
    "history",
    "horror",
    "love"
];

//Случайный жанр из списка
function randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

//Основная функция получает книги из сайта
export async function generateBooks(count = 10) {
    //Пробуем 5 раз получить книги
    for (let attempt = 0; attempt < 5; attempt++) {
        try {
            //Выбираем случайный жанр
            const subject = randomItem(SUBJECTS);
            
            //Ссылка на сайт с книгами
            const url = `https://openlibrary.org/subjects/${subject}.json?limit=50`;
            
            //Получаем данные с сайта
            const response = await fetch(url);
            if (!response.ok) continue;
            
            //Преобразуем в обычный объект
            const data = await response.json();
            
            //Проверяем, есть ли книги в ответе
            if (!data.works || !Array.isArray(data.works)) continue;
            
            //Отбираем только хорошие книги (с названием и автором)
            const goodBooks = data.works.filter(book => 
                book.title && book.authors && book.authors.length > 0
            );
            
            //Берем нужное кол-во
            const selectedBooks = goodBooks.slice(0, count);
            
            //Преобразуем в наш формат
            const books = selectedBooks.map(book => ({
                id: crypto.randomUUID(), // Уникальный номер
                title: book.title || 'Без названия',
                author: book.authors.map(a => a.name).join(', '), // Все авторы через запятую
                genre: subject,
                year: book.first_publish_year || null,
                rating: parseFloat((Math.random() * 2 + 3).toFixed(1)) // Случайная оценка 3-5
            }));
            
            //Если получили книги, то возвращаем
            if (books.length > 0) return books;
            
        } catch (error) {
            console.log("Ошибка, пробуем ещё раз");
        }
    }
    
    //Если ничего не получилось, то ошибка
    throw new Error('Не удалось получить книги');
}