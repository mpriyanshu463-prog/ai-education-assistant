const { OpenAIEmbeddings } = require('@langchain/openai');
const { MemoryVectorStore } = require('langchain/vectorstores/memory');
const { Document } = require('langchain/document');

let vectorStore = null;

const initVectorStore = async () => {
    try {
        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
            console.warn('⚠️  WARNING: OPENAI_API_KEY is not set. Vector Store will not be initialized.');
            return;
        }

        const embeddings = new OpenAIEmbeddings({
            openAIApiKey: process.env.OPENAI_API_KEY
        });

        // Initialize with some dummy educational documents
        // In a real scenario, this would be populated by uploading course materials, PDFs, etc.
        const docs = [
            new Document({ pageContent: 'React is a library for building user interfaces. It uses a virtual DOM.', metadata: { topic: 'React' } }),
            new Document({ pageContent: 'Machine Learning relies on data to train models. Supervised learning requires labeled data.', metadata: { topic: 'Machine Learning' } }),
            new Document({ pageContent: 'Flutter is a UI toolkit from Google for building natively compiled applications.', metadata: { topic: 'Flutter' } }),
            new Document({ pageContent: 'A vector database stores data as high-dimensional vectors, enabling semantic search.', metadata: { topic: 'Vector Databases' } }),
            new Document({ pageContent: 'Photosynthesis is the process used by plants to convert light energy into chemical energy.', metadata: { topic: 'Biology' } })
        ];

        vectorStore = await MemoryVectorStore.fromDocuments(docs, embeddings);
        console.log('Memory Vector Store initialized with sample documents.');
    } catch (error) {
        console.error('❌ Failed to initialize Vector Store:', error.message);
    }
};

const getRelevantContext = async (query, k = 2) => {
    if (!vectorStore) {
        return '';
    }
    
    try {
        const results = await vectorStore.similaritySearch(query, k);
        return results.map(doc => doc.pageContent).join('\n\n');
    } catch (error) {
        console.error('Vector Search Error:', error);
        return '';
    }
};

const addDocument = async (content, metadata = {}) => {
    if (!vectorStore) return;
    
    try {
        const doc = new Document({ pageContent: content, metadata });
        await vectorStore.addDocuments([doc]);
        return true;
    } catch (error) {
        console.error('Add Document Error:', error);
        return false;
    }
};

module.exports = {
    initVectorStore,
    getRelevantContext,
    addDocument
};
