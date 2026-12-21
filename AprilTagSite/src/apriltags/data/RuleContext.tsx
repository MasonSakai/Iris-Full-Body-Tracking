import type { PlacementRule } from "@apriltag/placement_rules/PlacementRule";
import { createContext, useContext, useState, type ReactNode } from "react"

type RulesContextType = {
    rules: PlacementRule[];
    addRule: (rule: PlacementRule) => void;
}

const RulesContext = createContext<RulesContextType | null>(null);
export const useRules = () => useContext(RulesContext);

export function RulesProvider({ children } : { children: ReactNode }) {
    const [rules, setRules] = useState<PlacementRule[]>([]);

    const addRule = (rule: PlacementRule) => setRules(prev => [...prev, rule]);

    return (
        <RulesContext.Provider value={{ rules, addRule }}>
            { children }
        </RulesContext.Provider>
    );
};