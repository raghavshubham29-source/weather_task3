async function getWeather() {

    const city = document.getElementById("city").value.trim();

    if(!city){
        alert("Enter city name");
        return;
    }

    document.getElementById("weatherResult").innerHTML = "Loading...";
    document.getElementById("forecastResult").innerHTML = "";
    document.getElementById("newsResult").innerHTML = "";

    try{

        

        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );

        const geoData = await geoResponse.json();

        if(!geoData.results){
            throw new Error("City not found");
        }

        const {
            latitude,
            longitude,
            name,
            country
        } = geoData.results[0];

        

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=4&timezone=auto`
        );

        const weatherData = await weatherResponse.json();

        document.getElementById("weatherResult").innerHTML = `
            <div class="card">
                <h2>${name}, ${country}</h2>

                <p> Temperature:
                ${weatherData.current.temperature_2m}°C</p>

                <p> Humidity:
                ${weatherData.current.relative_humidity_2m}%</p>

                <p> Wind:
                ${weatherData.current.wind_speed_10m} km/h</p>
            </div>
        `;

        

        let forecastHTML = `
            <h2>7 Day Forecast</h2>
            <div class="forecast-grid">
        `;

        for(let i=0;i<weatherData.daily.time.length;i++){

            forecastHTML += `
                <div class="forecast-card">
                    <h4>${weatherData.daily.time[i]}</h4>

                    <p> ${weatherData.daily.temperature_2m_max[i]}°C</p>

                    <p> ${weatherData.daily.temperature_2m_min[i]}°C</p>

                    <p> ${weatherData.daily.precipitation_probability_max[i]}%</p>
                </div>
            `;
        }

        forecastHTML += "</div>";

        document.getElementById("forecastResult").innerHTML =
            forecastHTML;

        

        const NEWS_API_KEY = "54f8272b1ca8cb8cbfc11f11e58bcf70";

        const newsResponse = await fetch(
            `https://gnews.io/api/v4/search?q=${city}&lang=en&max=5&apikey=${NEWS_API_KEY}`
        );

        const newsData = await newsResponse.json();

        let newsHTML = `
            <h2 style="margin-top:30px">
                Latest News
            </h2>
        `;

        if(newsData.articles){

            newsData.articles.forEach(article=>{

                newsHTML += `
                    <div class="news-card">

                        <h4>${article.title}</h4>

                        <p>
                            ${article.description || ""}
                        </p>

                        <br>

                        <a href="${article.url}"
                           target="_blank">
                           Read More →
                        </a>

                    </div>
                `;
            });

        }else{
            newsHTML += `<p>No news found.</p>`;
        }

        document.getElementById("newsResult").innerHTML =
            newsHTML;

    }
    catch(error){

        document.getElementById("weatherResult").innerHTML =
            "<p>City not found!</p>";
    }
}

document.getElementById("city")
.addEventListener("keypress",(e)=>{

    if(e.key==="Enter"){
        getWeather();
    }

});