import { IMerkleTreeLeafProcessed } from '@/types';
import { Search } from 'lucide-react';
import { useState } from 'react';

const pageSize = 20;

export const ListView: React.FC<{
    leaves: IMerkleTreeLeafProcessed[];
    onNodeClick: (leaf: IMerkleTreeLeafProcessed) => void;
}> = ({ leaves, onNodeClick }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);

    const filteredLeaves = leaves.filter(
        (leaf) =>
            leaf.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
            leaf.amount.includes(searchTerm) ||
            leaf.hash.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    const paginatedLeaves = filteredLeaves.slice(0, pageSize * page + 1);

    return (
        <div className="space-y-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search addresses, amounts, or hashes..."
                    value={searchTerm}
                    onChange={(e) => {
                        setPage(1);
                        setSearchTerm(e.target.value);
                    }}
                    className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            <div className="overflow-x-auto">
                <table className="w-full bg-gray-800 rounded-lg overflow-hidden">
                    <thead className="bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                Address
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                Amount
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                Hash
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {paginatedLeaves.map((leaf, index) => (
                            <tr key={index} className="hover:bg-gray-700 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <code className="text-sm text-green-400">{leaf.address}</code>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <code className="text-sm text-blue-400">{leaf.amount}</code>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap max-w-xs">
                                    <code className="text-sm text-yellow-400 truncate block">
                                        {leaf.hash.slice(0, 20)}...
                                    </code>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <button
                                        onClick={() => onNodeClick(leaf)}
                                        className="cursor-pointer text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
                                    >
                                        View Details
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredLeaves.length > paginatedLeaves.length && (
                <button
                    onClick={() => setPage((current) => current + 1)}
                    className="cursor-pointer flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-blue-600 text-white justify-self-center"
                >
                    View More
                </button>
            )}

            {filteredLeaves.length === 0 && searchTerm && (
                <div className="text-center py-8">
                    <p className="text-gray-400">No results found for `{searchTerm}`</p>
                </div>
            )}
        </div>
    );
};
