const neo4j = require('neo4j-driver');

let driver = null;
let useMock = false;

const initKnowledgeGraph = () => {
    const uri = process.env.NEO4J_URI;
    const user = process.env.NEO4J_USER;
    const password = process.env.NEO4J_PASSWORD;

    if (!uri) {
        console.warn('⚠️  WARNING: NEO4J_URI is not set. Using mock Knowledge Graph for learning paths.');
        useMock = true;
        return;
    }

    try {
        driver = neo4j.driver(uri, neo4j.auth.basic(user, password));
        console.log('Neo4j Knowledge Graph initialized');
    } catch (error) {
        console.error('❌ Failed to initialize Neo4j:', error.message);
        useMock = true;
    }
};

const getLearningPath = async (topic, currentProgress = []) => {
    if (useMock || !driver) {
        return getMockLearningPath(topic, currentProgress);
    }

    const session = driver.session();
    try {
        // Example query to get a structured learning path for a topic based on progress
        const query = `
            MATCH (t:Topic {name: $topic})-[:REQUIRES*0..3]->(prereq:Topic)
            WHERE NOT prereq.name IN $currentProgress
            RETURN prereq.name AS requiredTopic
            ORDER BY size((prereq)<-[:REQUIRES]-()) DESC
        `;
        const result = await session.run(query, { topic, currentProgress });
        
        const path = result.records.map(record => record.get('requiredTopic'));
        
        if (path.length === 0) {
            // Fallback if topic not in DB
            return getMockLearningPath(topic, currentProgress);
        }
        
        return {
            topic,
            path,
            source: 'neo4j',
            status: 'success'
        };
    } catch (error) {
        console.error('Neo4j Query Error:', error);
        return getMockLearningPath(topic, currentProgress);
    } finally {
        await session.close();
    }
};

const getMockLearningPath = (topic, currentProgress) => {
    // A mock structured response simulating what a Knowledge Graph would return
    const mockGraph = {
        'Machine Learning': ['Mathematics for ML', 'Python Programming', 'Data Preprocessing', 'Supervised Learning', 'Unsupervised Learning'],
        'React': ['HTML/CSS Basics', 'JavaScript ES6+', 'React Fundamentals', 'Hooks', 'State Management'],
        'Flutter': ['Dart Basics', 'Flutter Widgets', 'State Management in Flutter', 'Networking', 'Publishing'],
        'Data Structures': ['Basic Programming', 'Arrays & Strings', 'Linked Lists', 'Trees', 'Graphs'],
    };

    let fullPath = mockGraph[topic];
    if (!fullPath) {
        fullPath = ['Introduction to ' + topic, 'Core Concepts of ' + topic, 'Advanced ' + topic, topic + ' Project'];
    }

    // Filter out topics the student has already completed
    const remainingPath = fullPath.filter(step => !currentProgress.includes(step));

    return {
        topic,
        path: remainingPath,
        source: 'mock',
        status: 'success',
        note: 'This is a mocked learning path. Configure Neo4j to use the real knowledge graph.'
    };
};

const closeKnowledgeGraph = async () => {
    if (driver) {
        await driver.close();
    }
};

module.exports = {
    initKnowledgeGraph,
    getLearningPath,
    closeKnowledgeGraph
};
