
import { GoogleGenAI, Type } from "@google/genai";

// Initialize AI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// State Management
let currentCategory = 'All';
let currentSubCategory = 'All';
let newsArticles = [];
let searchDebounce;

const categories = ['All', 'Global', 'Crime', 'War', 'History', 'Sports'];
const crimeSubs = ['All', 'Murder', 'Robbery', 'Sexual Assault', 'Cybercrime', 'Fraud'];

// DOM Elements
const categoryNav = document.getElementById('category-nav');
const crimeSubNav = document.getElementById('crime-subnav');
const heroTitle = document.getElementById('hero-title');
const sectionTitle = document.getElementById('section-title');
const newsGrid = document.getElementById('news-grid');
const loader = document.getElementById('loader');
const globalSearch = document.getElementById('global-search');
const modal = document.getElementById('article-modal');

// --- Initialization ---
function init() {
    renderCategoryNav();
    renderCrimeSubNav();
    loadNews();
    
    globalSearch.addEventListener('input', (e) => {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => {
            renderNews(e.target.value);
        }, 300);
    });
}

// --- UI Rendering ---
function renderCategoryNav() {
    categoryNav.innerHTML = categories.map(cat => `
        <button 
            onclick="setCategory('${cat}')"
            class="px-5 py-2 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${currentCategory === cat ? 'bg-rose-600 text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800 border border-transparent hover:border-white/10'}"
        >
            ${cat === 'All' ? 'Home' : cat}
        </button>
    `).join('');
}

function renderCrimeSubNav() {
    if (currentCategory === 'Crime') {
        crimeSubNav.classList.remove('hidden');
        crimeSubNav.classList.add('flex');
        crimeSubNav.innerHTML = crimeSubs.map(sub => `
            <button 
                onclick="setSubCategory('${sub}')"
                class="px-4 py-2 rounded text-[9px] font-black uppercase tracking-widest border transition-all ${currentSubCategory === sub ? 'bg-rose-600 border-rose-600 text-white' : 'bg-neutral-900 border-white/5 text-neutral-500 hover:text-white'}"
            >
                ${sub}
            </button>
        `).join('');
    } else {
        crimeSubNav.classList.add('hidden');
        crimeSubNav.classList.remove('flex');
    }
}

async function loadNews() {
    newsGrid.innerHTML = '';
    loader.classList.remove('hidden');
    
    try {
        const data = await fetchAIArticles(currentCategory, currentSubCategory);
        newsArticles = data;
        renderNews();
    } catch (err) {
        newsGrid.innerHTML = `<div class="col-span-full py-20 text-center text-rose-500 font-bold uppercase tracking-widest">Intelligence Gateway Connection Failed. Please retry.</div>`;
    } finally {
        loader.classList.add('hidden');
    }
}

function renderNews(query = '') {
    const filtered = query 
        ? newsArticles.filter(a => a.title.toLowerCase().includes(query.toLowerCase()) || a.summary.toLowerCase().includes(query.toLowerCase()))
        : newsArticles;

    if (filtered.length === 0) {
        newsGrid.innerHTML = `<div class="col-span-full py-20 text-center text-neutral-600 uppercase tracking-widest text-xs">No records found matching criteria.</div>`;
        return;
    }

    newsGrid.innerHTML = filtered.map(article => `
        <article onclick="openDeepDive('${encodeURIComponent(article.title)}', '${article.category}')" class="news-card group glass-card rounded-xl overflow-hidden cursor-pointer flex flex-col h-full hover:border-rose-600/50 transition-all duration-500">
            <div class="relative aspect-video overflow-hidden">
                <img src="${article.imageUrl}" class="news-card-img w-full h-full object-cover" alt="Article Visual">
                <div class="absolute top-4 left-4 flex gap-2">
                    <span class="px-3 py-1 text-[9px] font-bold uppercase tracking-widest bg-black/60 backdrop-blur border border-white/10 rounded-full text-neutral-300">
                        ${article.category}
                    </span>
                </div>
            </div>
            <div class="p-6 flex flex-col flex-grow">
                <div class="flex justify-between items-center mb-3">
                    <span class="text-[9px] font-bold text-neutral-500 uppercase tracking-widest">${article.timestamp}</span>
                    <span class="text-[9px] font-bold text-rose-600 uppercase italic">${article.author}</span>
                </div>
                <h3 class="text-xl font-bold font-display leading-tight mb-4 group-hover:text-rose-500 transition-colors">${article.title}</h3>
                <p class="text-neutral-400 text-sm line-clamp-3 mb-6">${article.summary}</p>
                <div class="mt-auto flex items-center justify-between pt-4 border-t border-white/5">
                    <span class="text-[10px] font-bold uppercase tracking-widest text-neutral-500 group-hover:text-white">Read Full Intel →</span>
                    <span class="text-[10px] text-neutral-600 italic">Verified</span>
                </div>
            </div>
        </article>
    `).join('');
}

// --- Event Handlers ---
window.setCategory = (cat) => {
    currentCategory = cat;
    currentSubCategory = 'All';
    heroTitle.innerHTML = cat === 'All' ? `THE <span class="text-rose-600 italic">FRONT</span> PAGE` : `${cat.toUpperCase()} <span class="text-rose-600 italic">DESK</span>`;
    sectionTitle.innerText = `${cat} Intelligence Feed`;
    renderCategoryNav();
    renderCrimeSubNav();
    loadNews();
};

window.setSubCategory = (sub) => {
    currentSubCategory = sub;
    renderCrimeSubNav();
    loadNews();
};

window.closeModal = () => {
    modal.classList.add('hidden');
};

window.openDeepDive = async (title, category) => {
    const decodedTitle = decodeURIComponent(title);
    modal.classList.remove('hidden');
    const modalHeader = document.getElementById('modal-header');
    const modalContent = document.getElementById('modal-content');
    
    modalHeader.innerHTML = `
        <span class="text-[10px] font-bold uppercase tracking-ultra text-rose-600">Deep Dive Investigation</span>
        <h2 class="text-2xl font-display font-bold text-white">${decodedTitle}</h2>
    `;
    
    modalContent.innerHTML = `
        <div class="flex flex-col items-center justify-center py-20 gap-4">
            <div class="w-8 h-8 border-2 border-rose-600/20 border-t-rose-600 rounded-full animate-spin"></div>
            <p class="text-xs uppercase tracking-widest font-bold text-neutral-500">Decrypting File Data...</p>
        </div>
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `As VIKA NEWS INVESTIGATIVE BOARD, provide a 500-word deep-dive report on: "${decodedTitle}". 
                      Section: ${category}. 
                      Include Tactical Overview, Geopolitical/Social Impact, and Historical/Legal Context. 
                      Format with # for headers.`,
            config: { tools: [{ googleSearch: {} }] }
        });

        const text = response.text || "Report unavailable.";
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        
        let htmlContent = text.split('\n').map(line => {
            if (line.startsWith('#')) return `<h3 class="text-white font-bold text-xl mt-8 mb-4 border-l-4 border-rose-600 pl-4 uppercase tracking-wider">${line.replace(/#/g, '').trim()}</h3>`;
            return `<p class="text-neutral-400 leading-relaxed mb-4 text-lg">${line}</p>`;
        }).join('');

        if (sources.length > 0) {
            htmlContent += `
                <div class="mt-16 p-6 border border-rose-600/20 rounded-xl bg-rose-600/5">
                    <h4 class="text-xs font-bold uppercase tracking-widest text-rose-600 mb-4">Verification Sources</h4>
                    <div class="flex flex-wrap gap-4">
                        ${sources.filter(s => s.web).map(s => `
                            <a href="${s.web.uri}" target="_blank" class="text-[10px] font-bold text-neutral-500 hover:text-white uppercase tracking-tighter underline">🔗 ${s.web.title}</a>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        modalContent.innerHTML = htmlContent;
    } catch (err) {
        modalContent.innerHTML = `<div class="py-20 text-center text-rose-500 uppercase font-bold tracking-widest">Failed to decrypt intelligence. Error: 0xVK_404</div>`;
    }
};

// --- API Services ---
async function fetchAIArticles(cat, sub) {
    const prompt = `ACT AS VIKA NEWS EDITORIAL BOARD. 
    Fetch 15 major news stories for category ${cat} ${cat === 'Crime' ? 'and sub-category ' + sub : ''}. 
    Focus: 60% India, 40% Global. 
    Provide: title, summary (3 sentences), location, relative timestamp, and Journalist Name. 
    Return as JSON array.`;

    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        summary: { type: Type.STRING },
                        location: { type: Type.STRING },
                        timestamp: { type: Type.STRING },
                        author: { type: Type.STRING }
                    },
                    required: ["title", "summary", "location", "timestamp", "author"]
                }
            }
        }
    });

    const results = JSON.parse(response.text || "[]");
    return results.map((item, i) => ({
        ...item,
        id: `vika-${Date.now()}-${i}`,
        category: cat === 'All' ? 'Global' : cat,
        imageUrl: `https://picsum.photos/seed/${encodeURIComponent(item.title)}/800/450`
    }));
}

// Start
init();
