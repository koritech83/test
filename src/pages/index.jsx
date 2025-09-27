import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Competitors from "./Competitors";

import ImprovementPlan from "./ImprovementPlan";

import AutoOptimizer from "./AutoOptimizer";

import Settings from "./Settings";

import KeywordResearch from "./KeywordResearch";

import InstagramAnalyzer from "./InstagramAnalyzer";

import InstagramConnect from "./InstagramConnect";

import SocialMediaHub from "./SocialMediaHub";

import SocialMediaConnect from "./SocialMediaConnect";

import SGEOptimizer from "./SGEOptimizer";

import UXAnalyzer from "./UXAnalyzer";

import SERPTracker from "./SERPTracker";

import SearchIntentAnalyzer from "./SearchIntentAnalyzer";

import VoiceSearchAnalyzer from "./VoiceSearchAnalyzer";

import Admin from "./Admin";

import Pricing from "./Pricing";

import TermsAndConditions from "./TermsAndConditions";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Competitors: Competitors,
    
    ImprovementPlan: ImprovementPlan,
    
    AutoOptimizer: AutoOptimizer,
    
    Settings: Settings,
    
    KeywordResearch: KeywordResearch,
    
    InstagramAnalyzer: InstagramAnalyzer,
    
    InstagramConnect: InstagramConnect,
    
    SocialMediaHub: SocialMediaHub,
    
    SocialMediaConnect: SocialMediaConnect,
    
    SGEOptimizer: SGEOptimizer,
    
    UXAnalyzer: UXAnalyzer,
    
    SERPTracker: SERPTracker,
    
    SearchIntentAnalyzer: SearchIntentAnalyzer,
    
    VoiceSearchAnalyzer: VoiceSearchAnalyzer,
    
    Admin: Admin,
    
    Pricing: Pricing,
    
    TermsAndConditions: TermsAndConditions,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Competitors" element={<Competitors />} />
                
                <Route path="/ImprovementPlan" element={<ImprovementPlan />} />
                
                <Route path="/AutoOptimizer" element={<AutoOptimizer />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/KeywordResearch" element={<KeywordResearch />} />
                
                <Route path="/InstagramAnalyzer" element={<InstagramAnalyzer />} />
                
                <Route path="/InstagramConnect" element={<InstagramConnect />} />
                
                <Route path="/SocialMediaHub" element={<SocialMediaHub />} />
                
                <Route path="/SocialMediaConnect" element={<SocialMediaConnect />} />
                
                <Route path="/SGEOptimizer" element={<SGEOptimizer />} />
                
                <Route path="/UXAnalyzer" element={<UXAnalyzer />} />
                
                <Route path="/SERPTracker" element={<SERPTracker />} />
                
                <Route path="/SearchIntentAnalyzer" element={<SearchIntentAnalyzer />} />
                
                <Route path="/VoiceSearchAnalyzer" element={<VoiceSearchAnalyzer />} />
                
                <Route path="/Admin" element={<Admin />} />
                
                <Route path="/Pricing" element={<Pricing />} />
                
                <Route path="/TermsAndConditions" element={<TermsAndConditions />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}