import React, { useMemo } from 'react';
import {
    ReactFlow,
    Node,
    Edge,
    Controls,
    Background,
    Position,
    NodeTypes,
    BackgroundVariant,
    Handle,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { IMerkleTreeNode } from '@/types';
import MerkleTree from 'merkletreejs';

// Custom Node Component
const MerkleNode: React.FC<{
    data: {
        hash: string;
        level: number;
        index: number;
        isLeaf: boolean;
        isRoot: boolean;
        onClick: (node: IMerkleTreeNode) => void;
        nodeData: IMerkleTreeNode;
    };
}> = ({ data }) => {
    const { hash, level, index, isLeaf, isRoot, onClick, nodeData } = data;

    const getNodeTypeLabel = () => {
        if (isRoot) return 'Root';
        if (isLeaf) return 'Leaf';
        return 'Node';
    };

    const getNodeColor = () => {
        if (isRoot) return 'border-red-500 bg-red-900/20';
        if (isLeaf) return 'border-green-500 bg-green-900/20';
        return 'border-blue-500 bg-blue-900/20';
    };

    return (
        <div
            className={`cursor-pointer group relative rounded-lg p-4 border-2 transition-all duration-200 min-w-[180px] ${getNodeColor()} hover:shadow-lg hover:scale-105`}
            onClick={() => onClick(nodeData)}
        >
            {/* Node Type Badge */}
            <div className="text-xs font-medium text-gray-300 mb-2 text-center">
                {getNodeTypeLabel()} {index}
            </div>

            {/* Hash Display */}
            <div className="text-center">
                <code className="text-sm text-yellow-400 block font-mono">
                    {hash.slice(0, 8)}...{hash.slice(-8)}
                </code>
            </div>

            {/* Level Info */}
            <div className="text-xs text-gray-500 text-center mt-2">Level {level}</div>

            {/* Hover Effect */}
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-5 rounded-lg transition-opacity pointer-events-none" />

            {/* React Flow Handles */}
            {!isLeaf && (
                <Handle
                    type="source"
                    position={Position.Bottom}
                    id="bottom"
                    className="w-3 h-3 bg-gray-600 border-2 border-gray-800"
                />
            )}
            {!isRoot && (
                <Handle
                    type="target"
                    position={Position.Top}
                    id="top"
                    className="w-3 h-3 bg-gray-600 border-2 border-gray-800"
                />
            )}
        </div>
    );
};

// Custom node types
const nodeTypes: NodeTypes = {
    merkleNode: MerkleNode,
};

export const TreeView: React.FC<{
    tree: MerkleTree;
    onNodeClick: (node: IMerkleTreeNode) => void;
}> = ({ tree, onNodeClick }) => {
    const buildReactFlowData = useMemo(() => {
        const layers = tree.getLayers();
        const nodes: Node[] = [];
        const edges: Edge[] = [];

        // Calculate layout parameters
        const levelHeight = 150;
        const nodeSpacing = 220;
        const maxNodesInLayer = Math.max(...layers.map((layer) => layer.length));
        const totalWidth = maxNodesInLayer * nodeSpacing;

        // Build nodes
        layers.forEach((layer, levelIndex) => {
            const reversedLevel = layers.length - 1 - levelIndex; // Root at top
            const layerWidth = layer.length * nodeSpacing;
            const startX = (totalWidth - layerWidth) / 2;

            layer.forEach((hash, nodeIndex) => {
                const hashStr = `0x${hash.toString('hex')}`;
                const nodeId = `${levelIndex}-${nodeIndex}`;
                const isLeaf = levelIndex === 0;
                const isRoot = levelIndex === layers.length - 1;

                const nodeData: IMerkleTreeNode = {
                    hash: hashStr,
                    level: levelIndex,
                    index: nodeIndex,
                    isLeaf,
                    children: [],
                };

                const node: Node = {
                    id: nodeId,
                    type: 'merkleNode',
                    position: {
                        x: startX + nodeIndex * nodeSpacing,
                        y: reversedLevel * levelHeight,
                    },
                    data: {
                        hash: hashStr,
                        level: levelIndex,
                        index: nodeIndex,
                        isLeaf,
                        isRoot,
                        onClick: onNodeClick,
                        nodeData,
                    },
                    // Remove these as we're using explicit handles in the component
                };

                nodes.push(node);
            });
        });

        // Build edges (connections between nodes)
        for (let levelIndex = 0; levelIndex < layers.length - 1; levelIndex++) {
            const currentLayer = layers[levelIndex];
            const nextLayer = layers[levelIndex + 1];

            currentLayer.forEach((_, nodeIndex) => {
                const currentNodeId = `${levelIndex}-${nodeIndex}`;

                // Each pair of nodes in current level connects to one node in next level
                const parentIndex = Math.floor(nodeIndex / 2);
                if (parentIndex < nextLayer.length) {
                    const parentNodeId = `${levelIndex + 1}-${parentIndex}`;

                    const edge: Edge = {
                        id: `${currentNodeId}-${parentNodeId}`,
                        source: parentNodeId,
                        target: currentNodeId,
                        type: 'straight',
                        style: {
                            stroke: '#6B7280',
                            strokeWidth: 2,
                        },
                        animated: false,
                    };

                    edges.push(edge);
                }
            });
        }

        return { nodes, edges };
    }, [tree, onNodeClick]);

    return (
        <div className="h-[600px] w-full bg-gray-900 rounded-lg overflow-hidden">
            <ReactFlow
                nodes={buildReactFlowData.nodes}
                edges={buildReactFlowData.edges}
                nodeTypes={nodeTypes}
                fitView={true}
                fitViewOptions={{ padding: 0.2, includeHiddenNodes: false }}
                minZoom={0.1}
                maxZoom={2}
                defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
                proOptions={{ hideAttribution: true }}
                colorMode="dark"
            >
                <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#374151" />
                <Controls showZoom={true} showFitView={true} showInteractive={true} />
            </ReactFlow>
        </div>
    );
};
