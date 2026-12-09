export interface XChatPlanStep {
    title: string;
    status?: 'pending' | 'running' | 'done' | 'failed';
}
