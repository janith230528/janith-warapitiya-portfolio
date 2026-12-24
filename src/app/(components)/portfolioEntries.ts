export type PortfolioEntry = {
    title: string;
    description?: string;
    url?: string;
    image?: string; // Path under public, e.g. /projects/demo.jpg
};

export const projects: PortfolioEntry[] = [
    // { title: 'Project name', description: 'What it does', url: 'https://example.com' },
];

function certificate(title: string, issuer: string, file: string, credential?: string) {
    const pdf = '/Certificates/' + encodeURIComponent(file);
    const preview = '/Certificates/previews/' + encodeURIComponent(file.slice(0, -4)) + '.webp';
    return { title, issuer, pdf, preview, credential };
}

// Keep one entry per qualification. The home counter uses this list too.
export const certifications = [
    {
        title: 'API Beginner',
        issuer: 'Postman',
        preview: '/Certificates/api-beginner.1.png',
        pdf: undefined,
        credential: 'https://www.credly.com/badges/4ae9c3ed-2311-4039-aa4b-0fcb28a7f966/linked_in_profile',
    },
    certificate("Google AI Professional Certificate", "Google", "Google_AI_professional.pdf", "https://coursera.org/verify/professional-cert/TX5G3JC07YHC"),
    certificate("AI Fundamentals", "Google", "AI_fundamentals.pdf", "https://coursera.org/verify/JVLK0IPMQKKI"),
    certificate("AI for Brainstorming and Planning", "Google", "AI_for_brainstorming.pdf", "https://coursera.org/verify/6F5GPYAF6OTX"),
    certificate("AI for Research and Insights", "Google", "AI_for_research.pdf", "https://coursera.org/verify/QNDL2EW2B32R"),
    certificate("AI for Writing and Communicating", "Google", "AI_for_writing.pdf", "https://coursera.org/verify/TW3BMT61UJD0"),
    certificate("AI for Content Creation", "Google", "AI_for_content_creation.pdf", "https://coursera.org/verify/Y36C6AXPINKD"),
    certificate("AI for Data Analysis", "Google", "AI_for_data_analysis.pdf", "https://coursera.org/verify/SYF8ALFZNFDQ"),
    certificate("AI for App Building", "Google", "AI_for_app_building.pdf", "https://coursera.org/verify/CRDGJPO8QTRF"),
    certificate("AI for App Deployment", "Google", "AI_for_app_development.pdf", "https://coursera.org/verify/67S0ETIAEW3Y"),
    certificate("Start Writing Prompts like a Pro", "Google", "start_prompting_like_a_pro.pdf", "https://coursera.org/verify/OSMUAE8EJZXD"),
    certificate("Python for Data Science & AI: Hands-On Development", "IBM", "pythonfordsnai.pdf", "https://coursera.org/verify/GYNY4B81R46E"),
    certificate("Developing Back-End Apps with Node.js and Express", "IBM", "backendappswithnodeandexpress.pdf", "https://coursera.org/verify/ZK6V7ZIF2C5A"),
    certificate("Developing Front-End Apps with React", "IBM", "developingfrontendappswithreact.pdf", "https://coursera.org/verify/ZCWAF4B2JB7O"),
    certificate("Getting Started with Git and GitHub", "IBM", "Ibm_github.pdf", "https://coursera.org/verify/W8VOBUKSVBC0"),
    certificate("Introduction to HTML, CSS, & JavaScript", "IBM", "intro_to_htmlcssjs.pdf", "https://coursera.org/verify/95NXB219JFUA"),
    certificate("Introduction to Cloud Computing", "IBM", "intro_to_cloud_computing.pdf", "https://coursera.org/verify/V0U66GMEYNTN"),
    certificate("Introduction to Software Engineering", "IBM", "Introduction_to_stware_eng.pdf", "https://coursera.org/verify/5UWXYNS8H9DR"),
    certificate("Version Control", "Meta", "versionControlMeta.pdf", "https://coursera.org/verify/J75SNL5JEE7F"),
    certificate("Programming with JavaScript", "Meta", "programmingwithjs.pdf", "https://coursera.org/verify/Y3X94NZY8LY4"),
    certificate("Introduction to Mobile Development", "Meta", "Intro_to_mobile_dev.pdf", "https://coursera.org/verify/S68A0Z5J4O13"),
    certificate("AWS ECS Gateway Foundations", "Amazon Web Services", "awsECSgateway.pdf"),
    certificate("AWS Cloud Practitioner Essentials", "Amazon Web Services", "Aws.pdf"),
    certificate("Introduction to Structured Query Language (SQL)", "University of Michigan", "sql.pdf", "https://coursera.org/verify/TOH1LSLTCTGZ"),
    certificate("Building Web Applications in PHP", "University of Michigan", "building Web Applications in PHP.pdf", "https://coursera.org/verify/O8QRLZ42J40Z"),
    certificate("Containerization and Virtualization Concepts", "DataCamp", "containerization_and_virtualization_concepts.pdf"),
    certificate("GitHub Foundations", "DataCamp", "github_foundations.pdf"),
    certificate("Git Fundamentals", "DataCamp", "git_fundamentals.pdf"),
    certificate("Advanced Git", "DataCamp", "advanced_git.pdf"),
    certificate("Intermediate Git", "DataCamp", "Intermediate_git.pdf"),
    certificate("Intermediate GitHub Concepts", "DataCamp", "intermediate_github_concepts.pdf"),
    certificate("Introduction to Git", "DataCamp", "Intro_to_git.pdf"),
    certificate("Introduction to GitHub Concepts", "DataCamp", "intro_to_github_concepts.pdf"),
    certificate("Designing Your First Application on AWS", "AWS Student Builder Group at Sabaragamuwa University of Sri Lanka", "AWS-2026-S02-093.pdf"),
    certificate("Artificial Intelligence and Future-Ready Innovation", "gapHQ & UNIGAP", "Second_webinar-Certificates-62.pdf"),
    certificate("Impact Exchange, Student Research × Sri Lanka’s AI Future", "gapHQ & UNIGAP", "W1_298.pdf"),
    certificate("Graphic Design – Illustrator Course", "PSD Academy", "Certificate AGD 14-10.pdf"),
];
