export type EuLocale =
  | 'fr'
  | 'en'
  | 'de'
  | 'es'
  | 'it'
  | 'nl'
  | 'pt'
  | 'pl'
  | 'sv'
  | 'el';

export interface EuLanguageOption {
  code: EuLocale;
  label: string;
  nativeName: string;
  countryCode: string;
}

export const EU_LANGUAGES: EuLanguageOption[] = [
  { code: 'fr', label: 'French', nativeName: 'Français', countryCode: 'FR' },
  { code: 'en', label: 'English', nativeName: 'English', countryCode: 'EU' },
  { code: 'de', label: 'German', nativeName: 'Deutsch', countryCode: 'DE' },
  { code: 'es', label: 'Spanish', nativeName: 'Español', countryCode: 'ES' },
  { code: 'it', label: 'Italian', nativeName: 'Italiano', countryCode: 'IT' },
  { code: 'nl', label: 'Dutch', nativeName: 'Nederlands', countryCode: 'NL' },
  { code: 'pt', label: 'Portuguese', nativeName: 'Português', countryCode: 'PT' },
  { code: 'pl', label: 'Polish', nativeName: 'Polski', countryCode: 'PL' },
  { code: 'sv', label: 'Swedish', nativeName: 'Svenska', countryCode: 'SE' },
  { code: 'el', label: 'Greek', nativeName: 'Ελληνικά', countryCode: 'GR' },
];

export interface UiStrings {
  workspaceTitle: string;
  themeObsidian: string;
  themeLight: string;
  languageLabel: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroLead: string;
  heroSub: string;
  step1Title: string;
  dropzoneIdle: string;
  dropzoneSub: string;
  uploadingText: string;
  gcsLabel: string;
  gcsLimitNote: string;
  gcsPlaceholder: string;
  gcsAddButton: string;
  removeFile: string;
  legalText1: string;
  prohibitedUsePolicy: string;
  legalText2: string;
  terms: string;
  step2Title: string;
  questionPlaceholder: string;
  analyzeButton: string;
  uploadExamples: [string, string, string];
  datasetLabel: string;
  stopButton: string;
  newAnalysisButton: string;
  workingLabel: string;
  reportPlaceholderTitle: string;
  reportPlaceholderDesc: string;
  agentPanelTitle: string;
  tabChat: string;
  tabActivity: string;
  chatEmptyTitle: string;
  chatEmptyDesc: string;
  aiAnalystBadge: string;
  showingOnDashboard: string;
  clickToView: string;
  proposedDashboardUpdate: string;
  activeOnDashboard: string;
  clickToApplyInsights: string;
  activeReadyForPdf: string;
  applyToDashboard: string;
  analyzingData: string;
  viewFullSteps: string;
  waitingActivityTitle: string;
  waitingActivityDesc: string;
  followUpPlaceholderRunning: string;
  followUpPlaceholderIdle: string;
  sendButton: string;
  outputLabel: string;
  errorPrefix: string;
  inquiryPrefix: string;
  downloadPdf: string;
  renderingPdf: string;
  jsonButton: string;
  tabOverview: string;
  tabCharts: string;
  tabTables: string;
  tabRecommendations: string;
  tabPrint: string;
  executiveTakeaway: string;
  featuredVisualizations: string;
  viewAllCharts: string;
  noChartsQuery: string;
  priorityActions: string;
  noRecommendations: string;
  moreRecommendations: string;
  allVisualizations: string;
  zoomHint: string;
  noChartsAnalysis: string;
  supportingDataTables: string;
  searchRowsPlaceholder: string;
  noTablesReturned: string;
  strategicRoadmap: string;
  comprehensiveInsights: string;
  executiveIntelligenceDashboard: string;
  executiveSummary: string;
  keyPerformanceIndicators: string;
  visualizationsAnalytics: string;
  showingTopRows: string;
  footerAgent: string;
  methodologyPrefix: string;
  confidentialDashboard: string;
  closeButton: string;
  zoomButton: string;
  chartUnavailable: string;
  rowSingular: string;
  rowPlural: string;
  noMatchingRows: string;
  keyTrendFallback: string;
  stageLoading: string;
  stageProfiling: string;
  stageRendering: string;
  stageCompiling: string;
  stageModeling: string;
  stageAnalyzing: string;
  stageSetup: string;
  stageInitializing: string;
  errFileLimit: string;
  errGcsUri: string;
  errSessionExpired: string;
  errRateLimit: string;
  errNoReport: string;
  pdfExecutiveReport: string;
  pdfInquiry: string;
  pdfExecTakeaway: string;
  pdfKpi: string;
  pdfVisualAnalytics: string;
  pdfSupportingTables: string;
  pdfRecommendations: string;
  pdfPageOf: string;
  pdfFailed: string;
  sugCycling: [string, string, string];
  sugSales: [string, string, string];
  sugTraffic: [string, string, string];
  sugFinance: [string, string, string];
  sugGeneric: [string, string, string];
}

const EN_STRINGS: UiStrings = {
  workspaceTitle: 'Data Analyst Workspace',
  themeObsidian: 'Obsidian',
  themeLight: 'Light',
  languageLabel: 'EU Language',
  heroTitleLine1: 'Ask anything',
  heroTitleLine2: 'about your data',
  heroLead: 'AI Data Analyst delivers interactive data intelligence, analytics, and actionable insights.',
  heroSub: 'Upload one or more CSVs, ask a business question, and let the agent autonomously analyze it.',
  step1Title: 'Choose a dataset',
  dropzoneIdle: 'Drop CSV file(s) here or click to browse (<= 1MB)',
  dropzoneSub: 'Multiple related CSVs are supported for inline agent analysis',
  uploadingText: 'Uploading and preparing dataset...',
  gcsLabel: 'Paste a GCS URI for CSVs larger than 1MB',
  gcsLimitNote: 'Bypasses inline 1MB limit',
  gcsPlaceholder: 'gs://bucket-name/path/to/large_dataset.csv',
  gcsAddButton: 'Add GCS File',
  removeFile: 'Remove',
  legalText1: 'By using this feature, you confirm that you have the necessary rights to any content that you upload. Do not generate content that infringes on others’ intellectual property or privacy rights. Your use of this generative AI service is subject to our',
  prohibitedUsePolicy: 'Prohibited Use Policy',
  legalText2: 'Please note that uploads from Google Workspace may be used to develop and improve Google products and services in accordance with our',
  terms: 'terms',
  step2Title: 'Ask a business question',
  questionPlaceholder: 'e.g. Which product categories drive the most revenue, and how is it trending?',
  analyzeButton: 'Analyze',
  uploadExamples: [
    'Summarize the key trends and the most important drivers in this data.',
    'What are the top segments by value, and how do they differ?',
    'Are there any anomalies or outliers I should investigate?',
  ],
  datasetLabel: 'Dataset',
  stopButton: 'Stop',
  newAnalysisButton: 'New analysis',
  workingLabel: 'Working...',
  reportPlaceholderTitle: 'Report will be generated here',
  reportPlaceholderDesc: 'The agent is exploring the data and running your analysis in the background. Your final report and charts will appear in this space when complete.',
  agentPanelTitle: 'Analytics Agent',
  tabChat: 'Chat',
  tabActivity: 'Agent Activity',
  chatEmptyTitle: 'Agent Session',
  chatEmptyDesc: 'Start your analysis to chat with the agent and drill down into insights.',
  aiAnalystBadge: 'AI Data Analyst',
  showingOnDashboard: 'Showing on Dashboard',
  clickToView: 'Click to view',
  proposedDashboardUpdate: 'Proposed Dashboard Update',
  activeOnDashboard: 'Currently active on dashboard and PDF',
  clickToApplyInsights: 'Click to apply these new insights to the active report',
  activeReadyForPdf: 'Active & Ready for PDF',
  applyToDashboard: 'Apply to Dashboard',
  analyzingData: 'Analyzing data...',
  viewFullSteps: 'View full execution steps',
  waitingActivityTitle: 'Waiting for Agent Activity...',
  waitingActivityDesc: 'When the analysis runs, all Python executions, data profiling tasks, and visual operations will show up here.',
  followUpPlaceholderRunning: 'AI is typing, please wait...',
  followUpPlaceholderIdle: 'Ask a follow-up question...',
  sendButton: 'Send',
  outputLabel: 'Output',
  errorPrefix: 'Error',
  inquiryPrefix: 'Inquiry',
  downloadPdf: 'Download PDF',
  renderingPdf: 'Rendering PDF...',
  jsonButton: 'JSON',
  tabOverview: 'Overview',
  tabCharts: 'Visualizations',
  tabTables: 'Data Tables',
  tabRecommendations: 'Insights & Actions',
  tabPrint: 'Print Preview',
  executiveTakeaway: 'Executive AI Takeaway',
  featuredVisualizations: 'Featured Visualizations',
  viewAllCharts: 'View all {count} charts →',
  noChartsQuery: 'No visual charts generated for this query.',
  priorityActions: 'Priority Actions',
  noRecommendations: 'No specific recommendations emitted.',
  moreRecommendations: '+ {count} more recommendations →',
  allVisualizations: 'All Visualizations ({count})',
  zoomHint: 'Click any chart to inspect in full resolution',
  noChartsAnalysis: 'No visual charts generated for this analysis.',
  supportingDataTables: 'Supporting Data Tables ({count})',
  searchRowsPlaceholder: 'Search rows across tables...',
  noTablesReturned: 'No tabular data structures returned.',
  strategicRoadmap: 'Strategic Recommendations Roadmap',
  comprehensiveInsights: 'Comprehensive AI Insights',
  executiveIntelligenceDashboard: 'Executive Intelligence Dashboard',
  executiveSummary: 'Executive Summary',
  keyPerformanceIndicators: 'Key Performance Indicators',
  visualizationsAnalytics: 'Visualizations & Analytics',
  showingTopRows: 'Showing top 20 rows of {total} total rows.',
  footerAgent: 'AI Data Analyst Autonomous Agent',
  methodologyPrefix: 'Methodology:',
  confidentialDashboard: 'Confidential BI Dashboard',
  closeButton: 'Close',
  zoomButton: 'Zoom',
  chartUnavailable: 'Chart image expired or unavailable',
  rowSingular: 'row',
  rowPlural: 'rows',
  noMatchingRows: 'No matching rows found for "{query}".',
  keyTrendFallback: 'Key Trend',
  stageLoading: 'Loading dataset...',
  stageProfiling: 'Profiling tables...',
  stageRendering: 'Rendering charts...',
  stageCompiling: 'Compiling report...',
  stageModeling: 'Modeling...',
  stageAnalyzing: 'Analyzing...',
  stageSetup: 'Setting up environment...',
  stageInitializing: 'Initializing...',
  errFileLimit: 'File size exceeds 1MB inline limit. For CSV files > 1MB, please use the GCS URI option.',
  errGcsUri: 'GCS URI must start with gs:// (e.g. gs://bucket-name/large_dataset.csv)',
  errSessionExpired: 'This analysis session is no longer available. Start a new analysis and upload the dataset again.',
  errRateLimit: 'Rate limit or quota exceeded. Please try again in a few moments.',
  errNoReport: 'The analysis stream ended before a dashboard report was produced.',
  pdfExecutiveReport: 'EXECUTIVE INTELLIGENCE REPORT',
  pdfInquiry: 'Business Inquiry:',
  pdfExecTakeaway: 'Executive AI Takeaway',
  pdfKpi: 'Key Performance Indicators',
  pdfVisualAnalytics: 'Visual Analytics',
  pdfSupportingTables: 'Supporting Data Tables',
  pdfRecommendations: 'Strategic Recommendations',
  pdfPageOf: 'Page {page} of {total}',
  pdfFailed: 'Failed to generate PDF. Please try again.',
  sugCycling: [
    'Identify peak performance trends over time',
    'Analyze power zones and training metrics',
    'Show seasonal patterns in my activities',
  ],
  sugSales: [
    'Predict next month sales trends',
    'Identify outliers or revenue anomalies',
    'Highlight top sales drivers by segment',
  ],
  sugTraffic: [
    'Find user retention and churn trends',
    'Identify the busiest hours or days of traffic',
    'What are the main conversion or exit points?',
  ],
  sugFinance: [
    'Detect periods of highest volatility or expense spikes',
    'Forecast value trends for the next period',
    'Analyze category distribution or asset allocation',
  ],
  sugGeneric: [
    'Identify outliers or anomalies in the dataset',
    'What are the most significant correlations or patterns?',
    'Provide strategic recommendations based on this data',
  ],
};

const FR_STRINGS: UiStrings = {
  workspaceTitle: 'Espace Analyste Données',
  themeObsidian: 'Obsidien',
  themeLight: 'Clair',
  languageLabel: 'Langue UE',
  heroTitleLine1: 'Posez toutes vos questions',
  heroTitleLine2: 'sur vos données',
  heroLead: 'AI Data Analyst fournit une intelligence analytique interactive et des recommandations exploitables.',
  heroSub: 'Importez un ou plusieurs fichiers CSV, posez une question métier et laissez l’agent analyser vos données.',
  step1Title: 'Choisir un jeu de données',
  dropzoneIdle: 'Déposez vos fichiers CSV ici ou cliquez pour parcourir (<= 1 Mo)',
  dropzoneSub: 'Plusieurs fichiers CSV liés sont pris en charge pour l’analyse en ligne',
  uploadingText: 'Téléversement et préparation du jeu de données...',
  gcsLabel: 'Coller une URI GCS pour les fichiers CSV > 1 Mo',
  gcsLimitNote: 'Contourne la limite de 1 Mo',
  gcsPlaceholder: 'gs://nom-du-bucket/chemin/grand_fichier.csv',
  gcsAddButton: 'Ajouter fichier GCS',
  removeFile: 'Retirer',
  legalText1: 'En utilisant cette fonctionnalité, vous confirmez disposer des droits nécessaires sur les contenus importés. Ne générez pas de contenu portant atteinte aux droits de propriété intellectuelle ou à la vie privée. Votre utilisation est soumise à notre',
  prohibitedUsePolicy: 'Politique d’utilisation interdite',
  legalText2: 'Veuillez noter que les imports peuvent être utilisés pour améliorer les services conformément à nos',
  terms: 'conditions d’utilisation',
  step2Title: 'Poser une question métier',
  questionPlaceholder: 'ex. Quelles catégories génèrent le plus de revenus et quelle est leur tendance ?',
  analyzeButton: 'Analyser',
  uploadExamples: [
    'Résumez les tendances principales et les facteurs clés de ces données.',
    'Quels sont les segments les plus performants et comment diffèrent-ils ?',
    'Y a-t-il des anomalies ou valeurs aberrantes à examiner ?',
  ],
  datasetLabel: 'Jeu de données',
  stopButton: 'Arrêter',
  newAnalysisButton: 'Nouvelle analyse',
  workingLabel: 'Traitement en cours...',
  reportPlaceholderTitle: 'Le rapport sera généré ici',
  reportPlaceholderDesc: 'L’agent explore vos données et exécute l’analyse en arrière-plan. Votre tableau de bord et vos graphiques apparaîtront ici.',
  agentPanelTitle: 'Agent Analytique',
  tabChat: 'Discussion',
  tabActivity: 'Activité de l’agent',
  chatEmptyTitle: 'Session de l’agent',
  chatEmptyDesc: 'Lancez l’analyse pour échanger avec l’agent et approfondir les résultats.',
  aiAnalystBadge: 'Analyste IA',
  showingOnDashboard: 'Affiché sur le tableau',
  clickToView: 'Cliquer pour voir',
  proposedDashboardUpdate: 'Mise à jour du tableau de bord',
  activeOnDashboard: 'Actuellement actif sur le tableau et le PDF',
  clickToApplyInsights: 'Cliquez pour appliquer ces résultats au rapport actif',
  activeReadyForPdf: 'Actif et prêt pour PDF',
  applyToDashboard: 'Appliquer au tableau',
  analyzingData: 'Analyse des données...',
  viewFullSteps: 'Voir les étapes d’exécution',
  waitingActivityTitle: 'En attente d’activité...',
  waitingActivityDesc: 'Lors de l’analyse, les scripts Python, le profilage et les graphiques s’afficheront ici.',
  followUpPlaceholderRunning: 'L’IA rédige, veuillez patienter...',
  followUpPlaceholderIdle: 'Poser une question complémentaire...',
  sendButton: 'Envoyer',
  outputLabel: 'Sortie',
  errorPrefix: 'Erreur',
  inquiryPrefix: 'Question',
  downloadPdf: 'Télécharger PDF',
  renderingPdf: 'Génération PDF...',
  jsonButton: 'JSON',
  tabOverview: 'Vue d’ensemble',
  tabCharts: 'Visualisations',
  tabTables: 'Tableaux',
  tabRecommendations: 'Insights & Actions',
  tabPrint: 'Aperçu impression',
  executiveTakeaway: 'Synthèse exécutive IA',
  featuredVisualizations: 'Visualisations clés',
  viewAllCharts: 'Voir les {count} graphiques →',
  noChartsQuery: 'Aucun graphique généré pour cette requête.',
  priorityActions: 'Actions prioritaires',
  noRecommendations: 'Aucune recommandation spécifique émise.',
  moreRecommendations: '+ {count} autres recommandations →',
  allVisualizations: 'Toutes les visualisations ({count})',
  zoomHint: 'Cliquez sur un graphique pour l’agrandir',
  noChartsAnalysis: 'Aucun graphique généré pour cette analyse.',
  supportingDataTables: 'Tableaux de données ({count})',
  searchRowsPlaceholder: 'Rechercher dans les tableaux...',
  noTablesReturned: 'Aucun tableau de données retourné.',
  strategicRoadmap: 'Feuille de route stratégique',
  comprehensiveInsights: 'Analyses détaillées IA',
  executiveIntelligenceDashboard: 'Tableau de bord décisionnel',
  executiveSummary: 'Résumé exécutif',
  keyPerformanceIndicators: 'Indicateurs clés de performance',
  visualizationsAnalytics: 'Visualisations et analytique',
  showingTopRows: 'Affichage des 20 premières lignes sur {total}.',
  footerAgent: 'Agent autonome AI Data Analyst',
  methodologyPrefix: 'Méthodologie :',
  confidentialDashboard: 'Tableau de bord BI confidentiel',
  closeButton: 'Fermer',
  zoomButton: 'Agrandir',
  chartUnavailable: 'Image du graphique expirée ou indisponible',
  rowSingular: 'ligne',
  rowPlural: 'lignes',
  noMatchingRows: 'Aucune ligne correspondante pour « {query} ».',
  keyTrendFallback: 'Tendance clé',
  stageLoading: 'Chargement du jeu de données...',
  stageProfiling: 'Profilage des tables...',
  stageRendering: 'Rendu des graphiques...',
  stageCompiling: 'Compilation du rapport...',
  stageModeling: 'Modélisation...',
  stageAnalyzing: 'Analyse en cours...',
  stageSetup: 'Configuration de l’environnement...',
  stageInitializing: 'Initialisation...',
  errFileLimit: 'La taille dépasse la limite de 1 Mo. Pour les CSV > 1 Mo, utilisez l’option URI GCS.',
  errGcsUri: 'L’URI GCS doit commencer par gs:// (ex. gs://mon-bucket/donnees.csv)',
  errSessionExpired: 'Cette session d’analyse n’est plus disponible. Lancez une nouvelle analyse.',
  errRateLimit: 'Limite de requêtes atteinte. Veuillez réessayer dans quelques instants.',
  errNoReport: 'Le flux d’analyse s’est terminé avant la génération du rapport.',
  pdfExecutiveReport: 'RAPPORT DÉCISIONNEL EXÉCUTIF',
  pdfInquiry: 'Question métier :',
  pdfExecTakeaway: 'Synthèse exécutive IA',
  pdfKpi: 'Indicateurs clés de performance',
  pdfVisualAnalytics: 'Analyses visuelles',
  pdfSupportingTables: 'Tableaux de données',
  pdfRecommendations: 'Recommandations stratégiques',
  pdfPageOf: 'Page {page} sur {total}',
  pdfFailed: 'Échec de la génération du PDF. Veuillez réessayer.',
  sugCycling: [
    'Identifier les tendances de performance dans le temps',
    'Analyser les zones de puissance et indicateurs clés',
    'Montrer les variations saisonnières de mes activités',
  ],
  sugSales: [
    'Prévoir les tendances de ventes du mois prochain',
    'Identifier les valeurs aberrantes ou anomalies de revenus',
    'Mettre en évidence les principaux leviers de vente',
  ],
  sugTraffic: [
    'Analyser la rétention utilisateur et l’attrition',
    'Identifier les heures et jours de trafic les plus intenses',
    'Quels sont les principaux points de conversion ou de sortie ?',
  ],
  sugFinance: [
    'Détecter les pics de volatilité ou de dépenses',
    'Prévoir les tendances de valeur pour la prochaine période',
    'Analyser la répartition par catégorie ou allocation d’actifs',
  ],
  sugGeneric: [
    'Identifier les anomalies ou valeurs aberrantes du jeu de données',
    'Quelles sont les corrélations ou tendances les plus significatives ?',
    'Fournir des recommandations stratégiques basées sur ces données',
  ],
};

const DE_STRINGS: UiStrings = {
  ...EN_STRINGS,
  workspaceTitle: 'Datenanalyse-Arbeitsbereich',
  themeObsidian: 'Obsidian',
  themeLight: 'Hell',
  languageLabel: 'EU-Sprache',
  heroTitleLine1: 'Fragen Sie alles',
  heroTitleLine2: 'über Ihre Daten',
  heroLead: 'AI Data Analyst liefert interaktive Datenintelligenz, Analysen und umsetzbare Erkenntnisse.',
  heroSub: 'Laden Sie eine oder mehrere CSV-Dateien hoch, stellen Sie eine Geschäftsfrage und lassen Sie den Agenten autonom analysieren.',
  step1Title: 'Datensatz auswählen',
  dropzoneIdle: 'CSV-Datei(en) hier ablegen oder zum Durchsuchen klicken (<= 1 MB)',
  dropzoneSub: 'Mehrere verknüpfte CSVs werden für die Inline-Analyse unterstützt',
  uploadingText: 'Datensatz wird hochgeladen und vorbereitet...',
  gcsLabel: 'GCS-URI für CSVs größer als 1 MB einfügen',
  gcsLimitNote: 'Umgeht das 1-MB-Limit',
  gcsAddButton: 'GCS-Datei hinzufügen',
  removeFile: 'Entfernen',
  step2Title: 'Geschäftsfrage stellen',
  questionPlaceholder: 'z. B. Welche Produktkategorien erzielen den höchsten Umsatz und wie ist der Trend?',
  analyzeButton: 'Analysieren',
  uploadExamples: [
    'Fassen Sie die wichtigsten Trends und Treiber in diesen Daten zusammen.',
    'Welche Segmente haben den höchsten Wert und wie unterscheiden sie sich?',
    'Gibt es Anomalien oder Ausreißer, die ich untersuchen sollte?',
  ],
  datasetLabel: 'Datensatz',
  stopButton: 'Stoppen',
  newAnalysisButton: 'Neue Analyse',
  workingLabel: 'Wird bearbeitet...',
  agentPanelTitle: 'Analyse-Agent',
  tabChat: 'Chat',
  tabActivity: 'Agent-Aktivität',
  followUpPlaceholderRunning: 'KI schreibt, bitte warten...',
  followUpPlaceholderIdle: 'Anschlussfrage stellen...',
  sendButton: 'Senden',
  downloadPdf: 'PDF herunterladen',
  renderingPdf: 'PDF wird erstellt...',
  tabOverview: 'Übersicht',
  tabCharts: 'Visualisierungen',
  tabTables: 'Datentabellen',
  tabRecommendations: 'Erkenntnisse & Maßnahmen',
  tabPrint: 'Druckvorschau',
  executiveTakeaway: 'Zusammenfassung der KI',
  featuredVisualizations: 'Ausgewählte Visualisierungen',
  priorityActions: 'Prioritäre Maßnahmen',
  allVisualizations: 'Alle Visualisierungen ({count})',
  supportingDataTables: 'Unterstützende Datentabellen ({count})',
  searchRowsPlaceholder: 'Zeilen in Tabellen durchsuchen...',
  strategicRoadmap: 'Strategischer Maßnahmenplan',
  comprehensiveInsights: 'Umfassende KI-Erkenntnisse',
  closeButton: 'Schließen',
  zoomButton: 'Vergrößern',
  stageLoading: 'Datensatz wird geladen...',
  stageProfiling: 'Tabellen werden profiliert...',
  stageRendering: 'Diagramme werden erstellt...',
  stageCompiling: 'Bericht wird kompiliert...',
  stageModeling: 'Modellierung...',
  stageAnalyzing: 'Analyse läuft...',
  stageSetup: 'Umgebung wird eingerichtet...',
  stageInitializing: 'Initialisierung...',
  sugGeneric: [
    'Ausreißer oder Anomalien im Datensatz identifizieren',
    'Welche Korrelationen oder Muster sind am wichtigsten?',
    'Strategische Empfehlungen auf Basis dieser Daten geben',
  ],
};

const ES_STRINGS: UiStrings = {
  ...EN_STRINGS,
  workspaceTitle: 'Espacio de Análisis de Datos',
  themeObsidian: 'Obsidiana',
  themeLight: 'Claro',
  languageLabel: 'Idioma UE',
  heroTitleLine1: 'Pregunta cualquier cosa',
  heroTitleLine2: 'sobre tus datos',
  heroLead: 'AI Data Analyst ofrece inteligencia de datos interactiva, analítica e información accionable.',
  heroSub: 'Sube uno o más archivos CSV, haz una pregunta de negocio y deja que el agente los analice de forma autónoma.',
  step1Title: 'Elegir conjunto de datos',
  dropzoneIdle: 'Arrastra archivo(s) CSV aquí o haz clic para explorar (<= 1 MB)',
  dropzoneSub: 'Se admiten múltiples CSV relacionados para el análisis en línea',
  uploadingText: 'Subiendo y preparando el conjunto de datos...',
  gcsLabel: 'Pega un URI de GCS para archivos CSV mayores de 1 MB',
  gcsLimitNote: 'Supera el límite de 1 MB',
  gcsAddButton: 'Añadir archivo GCS',
  removeFile: 'Eliminar',
  step2Title: 'Haz una pregunta de negocio',
  questionPlaceholder: 'ej. ¿Qué categorías de productos generan más ingresos y cuál es su tendencia?',
  analyzeButton: 'Analizar',
  uploadExamples: [
    'Resume las tendencias clave y los factores más importantes en estos datos.',
    '¿Cuáles son los principales segmentos por valor y en qué se diferencian?',
    '¿Existen anomalías o valores atípicos que deba investigar?',
  ],
  datasetLabel: 'Conjunto de datos',
  stopButton: 'Detener',
  newAnalysisButton: 'Nuevo análisis',
  workingLabel: 'Procesando...',
  agentPanelTitle: 'Agente Analítico',
  tabChat: 'Chat',
  tabActivity: 'Actividad del agente',
  followUpPlaceholderRunning: 'La IA está escribiendo, espera...',
  followUpPlaceholderIdle: 'Haz una pregunta de seguimiento...',
  sendButton: 'Enviar',
  downloadPdf: 'Descargar PDF',
  renderingPdf: 'Generando PDF...',
  tabOverview: 'Resumen',
  tabCharts: 'Visualizaciones',
  tabTables: 'Tablas de datos',
  tabRecommendations: 'Ideas y Acciones',
  tabPrint: 'Vista de impresión',
  executiveTakeaway: 'Resumen ejecutivo de IA',
  featuredVisualizations: 'Visualizaciones destacadas',
  priorityActions: 'Acciones prioritarias',
  allVisualizations: 'Todas las visualizaciones ({count})',
  supportingDataTables: 'Tablas de datos ({count})',
  searchRowsPlaceholder: 'Buscar filas en las tablas...',
  strategicRoadmap: 'Hoja de ruta estratégica',
  comprehensiveInsights: 'Análisis detallados de IA',
  closeButton: 'Cerrar',
  zoomButton: 'Ampliar',
  stageLoading: 'Cargando datos...',
  stageProfiling: 'Perfilando tablas...',
  stageRendering: 'Generando gráficos...',
  stageCompiling: 'Compilando informe...',
  stageModeling: 'Modelando...',
  stageAnalyzing: 'Analizando...',
  stageSetup: 'Configurando entorno...',
  stageInitializing: 'Inicializando...',
  sugGeneric: [
    'Identificar anomalías o valores atípicos en el conjunto de datos',
    '¿Cuáles son las correlaciones o patrones más significativos?',
    'Proporcionar recomendaciones estratégicas basadas en estos datos',
  ],
};

const IT_STRINGS: UiStrings = {
  ...EN_STRINGS,
  workspaceTitle: 'Spazio Analisi Dati',
  themeObsidian: 'Ossidiana',
  themeLight: 'Chiaro',
  languageLabel: 'Lingua UE',
  heroTitleLine1: 'Chiedi qualsiasi cosa',
  heroTitleLine2: 'sui tuoi dati',
  heroLead: 'AI Data Analyst offre intelligence interattiva sui dati, analisi avanzate e indicazioni operative.',
  heroSub: 'Carica uno o più file CSV, fai una domanda di business e lascia che l’agente li analizzi autonomamente.',
  step1Title: 'Scegli un set di dati',
  dropzoneIdle: 'Trascina qui i file CSV o clicca per sfogliare (<= 1 MB)',
  dropzoneSub: 'Supporto per più file CSV correlati per analisi inline',
  uploadingText: 'Caricamento e preparazione del set di dati...',
  gcsLabel: 'Incolla un URI GCS per CSV superiori a 1 MB',
  gcsLimitNote: 'Supera il limite di 1 MB',
  gcsAddButton: 'Aggiungi file GCS',
  removeFile: 'Rimuovi',
  step2Title: 'Fai una domanda di business',
  questionPlaceholder: 'es. Quali categorie di prodotti generano più ricavi e qual è il trend?',
  analyzeButton: 'Analizza',
  uploadExamples: [
    'Riassumi le tendenze principali e i driver più importanti di questi dati.',
    'Quali sono i segmenti principali per valore e come differiscono?',
    'Ci sono anomalie o valori anomali da approfondire?',
  ],
  datasetLabel: 'Set di dati',
  stopButton: 'Ferma',
  newAnalysisButton: 'Nuova analisi',
  workingLabel: 'Elaborazione...',
  agentPanelTitle: 'Agente Analitico',
  tabChat: 'Chat',
  tabActivity: 'Attività agente',
  followUpPlaceholderRunning: 'L’IA sta scrivendo, attendi...',
  followUpPlaceholderIdle: 'Fai una domanda di approfondimento...',
  sendButton: 'Invia',
  downloadPdf: 'Scarica PDF',
  renderingPdf: 'Creazione PDF...',
  tabOverview: 'Panoramica',
  tabCharts: 'Visualizzazioni',
  tabTables: 'Tabelle dati',
  tabRecommendations: 'Insight e Azioni',
  tabPrint: 'Anteprima stampa',
  executiveTakeaway: 'Sintesi esecutiva IA',
  featuredVisualizations: 'Visualizzazioni principali',
  priorityActions: 'Azioni prioritarie',
  allVisualizations: 'Tutte le visualizzazioni ({count})',
  supportingDataTables: 'Tabelle dati ({count})',
  searchRowsPlaceholder: 'Cerca righe nelle tabelle...',
  strategicRoadmap: 'Piano d’azione strategico',
  comprehensiveInsights: 'Approfondimenti IA completi',
  closeButton: 'Chiudi',
  zoomButton: 'Ingrandisci',
  stageLoading: 'Caricamento dati...',
  stageProfiling: 'Profilazione tabelle...',
  stageRendering: 'Generazione grafici...',
  stageCompiling: 'Compilazione report...',
  stageModeling: 'Modellazione...',
  stageAnalyzing: 'Analisi in corso...',
  stageSetup: 'Configurazione ambiente...',
  stageInitializing: 'Inizializzazione...',
  sugGeneric: [
    'Identifica anomalie o valori anomali nel set di dati',
    'Quali sono le correlazioni o i modelli più significativi?',
    'Fornisci raccomandazioni strategiche basate su questi dati',
  ],
};

const NL_STRINGS: UiStrings = {
  ...EN_STRINGS,
  workspaceTitle: 'Data-analyse Werkruimte',
  themeObsidian: 'Obsidiaan',
  themeLight: 'Licht',
  languageLabel: 'EU-taal',
  heroTitleLine1: 'Vraag alles',
  heroTitleLine2: 'over uw gegevens',
  heroLead: 'AI Data Analyst levert interactieve data-intelligentie, analyses en bruikbare inzichten.',
  heroSub: 'Upload een of meer CSV-bestanden, stel een bedrijfsvraag en laat de agent deze zelfstandig analyseren.',
  step1Title: 'Kies een dataset',
  dropzoneIdle: 'Sleep CSV-bestand(en) hierheen of klik om te bladeren (<= 1 MB)',
  gcsLabel: 'Plak een GCS-URI voor CSV-bestanden groter dan 1 MB',
  gcsAddButton: 'GCS-bestand toevoegen',
  removeFile: 'Verwijderen',
  step2Title: 'Stel een bedrijfsvraag',
  analyzeButton: 'Analyseren',
  uploadExamples: [
    'Vat de belangrijkste trends en drijfveren in deze gegevens samen.',
    'Wat zijn de topsegmenten op basis van waarde en hoe verschillen ze?',
    'Zijn er afwijkingen of uitschieters om te onderzoeken?',
  ],
  datasetLabel: 'Dataset',
  stopButton: 'Stoppen',
  newAnalysisButton: 'Nieuwe analyse',
  agentPanelTitle: 'Analyse-agent',
  tabChat: 'Chat',
  tabActivity: 'Agent-activiteit',
  sendButton: 'Verzenden',
  downloadPdf: 'PDF downloaden',
  tabOverview: 'Overzicht',
  tabCharts: 'Visualisaties',
  tabTables: 'Datatabellen',
  tabRecommendations: 'Inzichten & Acties',
  tabPrint: 'Afdrukvoorbeeld',
  closeButton: 'Sluiten',
  zoomButton: 'Vergroten',
};

const PT_STRINGS: UiStrings = {
  ...EN_STRINGS,
  workspaceTitle: 'Espaço de Análise de Dados',
  themeObsidian: 'Obsidiana',
  themeLight: 'Claro',
  languageLabel: 'Idioma UE',
  heroTitleLine1: 'Pergunte qualquer coisa',
  heroTitleLine2: 'sobre os seus dados',
  heroLead: 'O AI Data Analyst oferece inteligência de dados interativa, analítica e recomendações acionáveis.',
  heroSub: 'Carregue um ou mais ficheiros CSV, faça uma pergunta de negócio e deixe o agente analisar autonomamente.',
  step1Title: 'Escolher conjunto de dados',
  dropzoneIdle: 'Largue ficheiro(s) CSV aqui ou clique para procurar (<= 1 MB)',
  gcsLabel: 'Cole um URI GCS para ficheiros CSV maiores que 1 MB',
  gcsAddButton: 'Adicionar ficheiro GCS',
  removeFile: 'Remover',
  step2Title: 'Faça uma pergunta de negócio',
  analyzeButton: 'Analisar',
  uploadExamples: [
    'Resuma as principais tendências e fatores determinantes nestes dados.',
    'Quais são os principais segmentos por valor e como diferem?',
    'Existem anomalias ou valores atípicos a investigar?',
  ],
  datasetLabel: 'Conjunto de dados',
  stopButton: 'Parar',
  newAnalysisButton: 'Nova análise',
  agentPanelTitle: 'Agente Analítico',
  tabChat: 'Conversa',
  tabActivity: 'Atividade do agente',
  sendButton: 'Enviar',
  downloadPdf: 'Transferir PDF',
  tabOverview: 'Visão geral',
  tabCharts: 'Visualizações',
  tabTables: 'Tabelas de dados',
  tabRecommendations: 'Insights e Ações',
  tabPrint: 'Pré-visualização',
  closeButton: 'Fechar',
  zoomButton: 'Ampliar',
};

const PL_STRINGS: UiStrings = {
  ...EN_STRINGS,
  workspaceTitle: 'Przestrzeń Analityki Danych',
  themeObsidian: 'Obsydian',
  themeLight: 'Jasny',
  languageLabel: 'Język UE',
  heroTitleLine1: 'Zapytaj o cokolwiek',
  heroTitleLine2: 'na temat swoich danych',
  heroLead: 'AI Data Analyst zapewnia interaktywną analizę danych oraz konkretne wnioski biznesowe.',
  heroSub: 'Prześlij jeden lub więcej plików CSV, zadaj pytanie i pozwól agentowi przeprowadzić analizę.',
  step1Title: 'Wybierz zbiór danych',
  dropzoneIdle: 'Upuść pliki CSV tutaj lub kliknij, aby wybrać (<= 1 MB)',
  gcsLabel: 'Wklej URI GCS dla plików CSV większych niż 1 MB',
  gcsAddButton: 'Dodaj plik GCS',
  removeFile: 'Usuń',
  step2Title: 'Zadaj pytanie biznesowe',
  analyzeButton: 'Analizuj',
  uploadExamples: [
    'Podsumuj główne trendy i najważniejsze czynniki w tych danych.',
    'Jakie są najlepsze segmenty pod względem wartości i czym się różnią?',
    'Czy występują anomalie lub wartości odstające do zbadania?',
  ],
  datasetLabel: 'Zbiór danych',
  stopButton: 'Zatrzymaj',
  newAnalysisButton: 'Nowa analiza',
  agentPanelTitle: 'Agent Analityczny',
  tabChat: 'Czat',
  tabActivity: 'Aktywność agenta',
  sendButton: 'Wyślij',
  downloadPdf: 'Pobierz PDF',
  tabOverview: 'Przegląd',
  tabCharts: 'Wizualizacje',
  tabTables: 'Tabele danych',
  tabRecommendations: 'Wnioski i Działania',
  tabPrint: 'Podgląd wydruku',
  closeButton: 'Zamknij',
  zoomButton: 'Powiększ',
};

const SV_STRINGS: UiStrings = {
  ...EN_STRINGS,
  workspaceTitle: 'Arbetsyta för Dataanalys',
  themeObsidian: 'Obsidian',
  themeLight: 'Ljus',
  languageLabel: 'EU-språk',
  heroTitleLine1: 'Fråga vad som helst',
  heroTitleLine2: 'om din data',
  heroLead: 'AI Data Analyst levererar interaktiv dataintelligens, analys och konkreta insikter.',
  heroSub: 'Ladda upp en eller flera CSV-filer, ställ en affärsfråga och låt agenten analysera självständigt.',
  step1Title: 'Välj dataset',
  dropzoneIdle: 'Släpp CSV-fil(er) här eller klicka för att bläddra (<= 1 MB)',
  gcsLabel: 'Klistra in en GCS-URI för CSV-filer större än 1 MB',
  gcsAddButton: 'Lägg till GCS-fil',
  removeFile: 'Ta bort',
  step2Title: 'Ställ en affärsfråga',
  analyzeButton: 'Analysera',
  uploadExamples: [
    'Sammanfatta de viktigaste trenderna och drivkrafterna i datan.',
    'Vilka är de största segmenten efter värde och hur skiljer de sig åt?',
    'Finns det några avvikelser eller extremvärden att undersöka?',
  ],
  datasetLabel: 'Dataset',
  stopButton: 'Stoppa',
  newAnalysisButton: 'Ny analys',
  agentPanelTitle: 'Analysagent',
  tabChat: 'Chatt',
  tabActivity: 'Agentaktivitet',
  sendButton: 'Skicka',
  downloadPdf: 'Ladda ner PDF',
  tabOverview: 'Översikt',
  tabCharts: 'Visualiseringar',
  tabTables: 'Datatabeller',
  tabRecommendations: 'Insikter & Åtgärder',
  tabPrint: 'Förhandsgranska',
  closeButton: 'Stäng',
  zoomButton: 'Zooma',
};

const EL_STRINGS: UiStrings = {
  ...EN_STRINGS,
  workspaceTitle: 'Χώρος Ανάλυσης Δεδομένων',
  themeObsidian: 'Οψιδιανός',
  themeLight: 'Φωτεινό',
  languageLabel: 'Γλώσσα ΕΕ',
  heroTitleLine1: 'Ρωτήστε οτιδήποτε',
  heroTitleLine2: 'για τα δεδομένα σας',
  heroLead: 'Το AI Data Analyst προσφέρει διαδραστική ευφυΐα δεδομένων, αναλύσεις και αξιοποιήσιμες πληροφορίες.',
  heroSub: 'Ανεβάστε ένα ή περισσότερα αρχεία CSV, κάντε μια επιχειρηματική ερώτηση και αφήστε τον πράκτορα να τα αναλύσει αυτόνομα.',
  step1Title: 'Επιλογή συνόλου δεδομένων',
  dropzoneIdle: 'Αποθέστε αρχεία CSV εδώ ή κάντε κλικ για αναζήτηση (<= 1 MB)',
  gcsLabel: 'Επικολλήστε ένα GCS URI για CSV μεγαλύτερα από 1 MB',
  gcsAddButton: 'Προσθήκη αρχείου GCS',
  removeFile: 'Αφαίρεση',
  step2Title: 'Κάντε μια επιχειρηματική ερώτηση',
  analyzeButton: 'Ανάλυση',
  uploadExamples: [
    'Συνοψίστε τις βασικές τάσεις και τους σημαντικότερους παράγοντες στα δεδομένα.',
    'Ποια είναι τα κορυφαία τμήματα βάσει αξίας και πώς διαφέρουν;',
    'Υπάρχουν ανωμαλίες ή ακραίες τιμές που πρέπει να διερευνηθούν;',
  ],
  datasetLabel: 'Σύνολο δεδομένων',
  stopButton: 'Διακοπή',
  newAnalysisButton: 'Νέα ανάλυση',
  agentPanelTitle: 'Πράκτορας Ανάλυσης',
  tabChat: 'Συνομιλία',
  tabActivity: 'Δραστηριότητα πράκτορα',
  sendButton: 'Αποστολή',
  downloadPdf: 'Λήψη PDF',
  tabOverview: 'Επισκόπηση',
  tabCharts: 'Οπτικοποιήσεις',
  tabTables: 'Πίνακες δεδομένων',
  tabRecommendations: 'Ευρήματα & Ενέργειες',
  tabPrint: 'Προεπισκόπηση εκτύπωσης',
  closeButton: 'Κλείσιμο',
  zoomButton: 'Μεγέθυνση',
};

export const UI_TRANSLATIONS: Record<EuLocale, UiStrings> = {
  fr: FR_STRINGS,
  en: EN_STRINGS,
  de: DE_STRINGS,
  es: ES_STRINGS,
  it: IT_STRINGS,
  nl: NL_STRINGS,
  pt: PT_STRINGS,
  pl: PL_STRINGS,
  sv: SV_STRINGS,
  el: EL_STRINGS,
};

export function getInitialLocale(): EuLocale {
  if (typeof window === 'undefined') return 'fr';
  const saved = window.localStorage.getItem('app_eu_locale') as EuLocale | null;
  if (saved && saved in UI_TRANSLATIONS) return saved;
  const nav = (window.navigator.language || '').slice(0, 2).toLowerCase() as EuLocale;
  if (nav && nav in UI_TRANSLATIONS) return nav;
  return 'fr';
}
