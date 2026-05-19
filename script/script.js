class Foto{
    constructor(url, legenda, lat, lon){
        this.url = url;
        this.legenda = legenda;
        this.localizacao = {lat, lon};
        this.dataCriacao = new Date();
    }

    obterCoordenadas(){
        return `Lat: ${this.localizacao.lat.toFixed(2)}, Lon: ${this.localizacao.lon.toFixed(2)}`
    }

    get resumo() {
        return `${this.legenda} - Capturada em: ${this.dataCriacao.toLocaleDateString()}`;
    }
}



const btn = document.querySelector("#btn-adicionar");
const galeria = document.querySelector("#galeria");
console.log(btn);

btn.addEventListener('click', ()=>{
    const url = document.querySelector("#ipt-url").value;
    const legenda = document.querySelector('#ipt-legenda').value;
    const lat = parseFloat(document.querySelector('#ipt-lat').value)|| 0;
    const lon = parseFloat(document.querySelector('#ipt-lon').value)|| 0;

    if(!url || !legenda) return alert("URL e Legenda são obrigatórios!");

    const novaFoto = new Foto(url, legenda, lat, lon);

    const card = document.createElement('div');
    card.className = 'card-foto';

    card.innerHTML = `
        <img src=${novaFoto.url} alt="${novaFoto.legenda}>
        <div class="card-info">
            <h3>${novaFoto.legenda}</h3>
            <p>${novaFoto.resumo}</p>
            <div>
                📍${novaFoto.localizacao}
            </div>
        </div>
        `;

    galeria.prepend(card);
        // Limpar Form 
        document.querySelectorAll("input").forEach(i=> i.value="");
});

 const obterLocalizacao = () => {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            (pos) => resolve(pos.coords),
            (err) => reject('Acesso á localização negado!')
        );
    });
};


 async function iniciarCamera(videoElement) {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true});
        videoElement.srcObject = stream;
        videoElement.play();
    } catch (err) {
        console.error("Erro ao acessar a câmera: ", err);
    }
}

class Galeria {
    constructor(containerId) {
        this.fotos = [];
        this.container = document.getElementById(containerId);
    }

    adicionarFoto(novaFoto) {
        this.fotos.push(novaFoto);
        this.renderizar();
    }

    renderizar() {
        this.container.innerHTML = ""; // Limpa para atualizar
        this.fotos.forEach(foto => {
            const card = document.createElement('div');
            card.className = 'foto-card';
            card.innerHTML = `
                <img src="${novaFoto.url}" alt="${novaFoto.legenda}">
                <p> <strong>${foto.legenda}</strong> </p>
                <small>${foto.obterCoordenadas()} </small>
            `;
            this.container.appendChild(card);
        });
    }
}

// Inicializando o sistema
const minhaGaleria = new Galeria('galeria-container');
const video = document.getElementById('webcam'); 
const canvas = document.getElementById('canvas');

// 1. Iniciar a câmera ao carregar
iniciarCamera(video);

// 2. Evento de Captura
const btnCapturar = document.getElementById("btn-capturar");
if (btnCapturar) {
    btnCapturar.addEventListener("click", async () => {
        const legendaInput = document.getElementById("legenda");
        const legenda = legendaInput ? (legendaInput.value || "Sem Legenda") : "Sem Legenda";

        let latitude = 0;
        let longitude = 0;

        try {
            const coords = await obterLocalizacao();
            latitude = coords.latitude;
            longitude = coords.longitude;
        } catch (erro) {
            console.warn(erro + "Prosseguindo sem coordenadas.");
        }

        if (video && canvas) {
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            const imagemURL = canvas.toDataURL("images/png");
            const novaFoto = new Foto(imagemURL, legenda, latitude, longitude);

            minhaGaleria.adicionarFoto(novaFoto);

            // Limpar o campo de legenda
            if (legendaInput) legendaInput.value = "";
        }
    });
}
