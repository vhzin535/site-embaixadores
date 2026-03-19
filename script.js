import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const SUPABASE_URL = 'https://ihcafeuvdtrqpqfepeuw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_7DCAy4pT7pzdWUUphlVdKw_jSFnsJa-';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const grid = document.getElementById('gridArquivos');
const btn = document.getElementById('btnUpload');
const input = document.getElementById('inputFile');

function avisar(texto) {
    const toast = document.getElementById('toast');
    toast.innerText = texto;
    toast.style.display = 'block';
    setTimeout(() => { toast.style.display = 'none'; }, 3500);
}

window.fecharModal = function() {
    const modal = document.getElementById('modalImagem');
    modal.style.setProperty('display', 'none', 'important');
}

async function carregarArquivos() {
    grid.innerHTML = "<p>Carregando galeria...</p>";
    
    const { data, error } = await supabase.storage.from('arquivos').list('', {
        sortBy: { column: 'created_at', order: 'desc' }
    });

    if (error) {
        grid.innerHTML = "<p>Erro ao conectar.</p>";
        return;
    }

    grid.innerHTML = ""; 

    data.forEach(item => {
        const { data: urlData } = supabase.storage.from('arquivos').getPublicUrl(item.name);
        const url = urlData.publicUrl;

        const card = document.createElement('div');
        card.className = 'card';

        // 1. Identifica se é vídeo (incluindo formatos da Apple como .mov e .quicktime)
        const nomeMinusculo = item.name.toLowerCase();
        const isVideo = nomeMinusculo.endsWith('.mp4') || 
                        nomeMinusculo.endsWith('.mov') || 
                        nomeMinusculo.endsWith('.quicktime');

        // 2. Identifica se é o formato de foto do iPhone (HEIC)
        const isHEIC = nomeMinusculo.endsWith('.heic');

        let mediaElement;

        if (isVideo) {
            // Adicionamos 'playsinline' que é obrigatório para vídeos carregarem no Safari do iPhone
            mediaElement = `<video src="${url}" controls playsinline preload="metadata"></video>`;
        } else if (isHEIC) {
            // Se for HEIC, avisamos que o formato precisa de conversão ou download
            mediaElement = `
                <div class="aviso-heic">
                    <p>📷 Foto iPhone (HEIC)</p>
                    <span>Para visualizar, clique em DOWNLOAD</span>
                </div>`;
        } else {
            mediaElement = `<img src="${url}" alt="Foto" class="img-clicavel">`;
        }

        const nomeExibicao = item.name.split('_').slice(1).join('_') || item.name;

        card.innerHTML = `
            ${mediaElement}
            <div class="card-info">
                <h3>${nomeExibicao}</h3>
                <div class="btn-group">
                    <button class="btn-baixar">DOWNLOAD</button>
                    <button class="btn-excluir">REMOVER</button>
                </div>
            </div>
        `;

        // 1. Ação de Ampliar (Clique na Imagem)
        const img = card.querySelector('.img-clicavel');
        if (img) {
            img.onclick = (e) => {
                e.stopPropagation();
                const modal = document.getElementById('modalImagem');
                const imgFull = document.getElementById('imgAmpliada');
                modal.style.setProperty('display', 'flex', 'important');
                imgFull.src = url;
            };
        }

        // 2. Ação de Download
        const btnDown = card.querySelector('.btn-baixar');
        btnDown.onclick = async (e) => {
            e.stopPropagation();
            const textoOriginal = btnDown.innerText;
            btnDown.innerText = "BAIXANDO...";
            try {
                const resposta = await fetch(url);
                const blob = await resposta.blob();
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = nomeExibicao;
                link.click();
            } catch (err) { window.open(url, '_blank'); }
            btnDown.innerText = textoOriginal;
        };

        // 3. Ação de Remover (CORRIGIDO: Agora dentro do loop)
        const btnExcluir = card.querySelector('.btn-excluir');
        btnExcluir.onclick = (e) => {
            e.stopPropagation();
            excluirArquivo(item.name);
        };

        grid.appendChild(card);
    });
}

async function excluirArquivo(nomeArquivo) {
    if (confirm("Deseja apagar este arquivo?")) {
        const { error } = await supabase.storage.from('arquivos').remove([nomeArquivo]);
        if (error) avisar("Erro ao excluir ❌");
        else { avisar("Removido! 🗑️"); carregarArquivos(); }
    }
}

btn.onclick = () => input.click();

input.onchange = async (e) => {
    const arquivos = e.target.files;
    if (!arquivos.length) return;
    btn.innerText = "Enviando...";
    for (let i = 0; i < arquivos.length; i++) {
        const nomeUnico = Date.now() + "_" + arquivos[i].name;
        await supabase.storage.from('arquivos').upload(nomeUnico, arquivos[i]);
    }
    avisar("Enviado com sucesso! ✅");
    input.value = "";
    btn.innerText = "Anexar Mídia";
    carregarArquivos();
};




carregarArquivos();