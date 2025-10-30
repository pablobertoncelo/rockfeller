// --- CONFIGURAÇÃO DO SANITY ---
const SANITY_PROJECT_ID = 'owkl9cwl';
const SANITY_DATASET = 'production';
const SANITY_API_VERSION = 'v2025-10-30';

// --- 1. CONSULTA GROQ ÚNICA (COMO STRING!) ---
export const ALL_CONTENT_QUERY = `{
    "carrossel": *[_type == "carrossel"][0] { 
        "imagem1Ref": imagem1.asset._ref, 
        "imagem2Ref": imagem2.asset._ref, 
        "imagem3Ref": imagem3.asset._ref 
    },
    "cursos": *[_type == "curso"] | order(nome asc) {
      nome, 
      duracao, 
      nivel, 
      "imagemRef": imagem.asset._ref
    },
    "metodologia": *[_type == "metodologia"][0] {
      "metodologiaImagem1Ref": metodologiaImagem1.asset._ref, 
      "metodologiaImagem2Ref": metodologiaImagem2.asset._ref
    },
    "feedbacks": *[_type == "feedback"] {
      depoimento, 
      depoimento2, 
      depoimento3 
    },
    "clientes": *[_type == "cliente"] {
      Nome, 
      Telefone, 
      Email, 
      Nivel, 
      Idade 
    }
}`;

// --- 2. FUNÇÃO GENÉRICA PARA BUSCA DE DADOS ---
export function buildQueryUrl(groqQuery) {
    const encodedQuery = encodeURIComponent(groqQuery);
    return `https://${SANITY_PROJECT_ID}.api.sanity.io/${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?query=${encodedQuery}`;
}

// --- 3. FUNÇÃO PARA BUSCA DE IMAGEM ---
// Usa a referência do asset (string) e não o objeto completo
export function buildImageUrl(assetRef, width = 800) {
    if (!assetRef || typeof assetRef !== 'string') return '';
    
    // O Sanity armazena a referência no formato image-HASH-WIDTHxHEIGHT-EXT
    const parts = assetRef.split('-');
    const id = parts[1]; 
    const extension = parts[3]; 

    // URL base do CDN de imagens do Sanity
    return `https://cdn.sanity.io/images/${SANITY_PROJECT_ID}/${SANITY_DATASET}/${id}.${extension}?w=${width}`;
}