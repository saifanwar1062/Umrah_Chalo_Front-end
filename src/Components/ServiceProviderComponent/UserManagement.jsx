import React, { useState, useEffect } from 'react';
import { Search, Eye, UserCheck, UserX, Mail, Phone, MapPin, User, X, Menu, Filter } from 'lucide-react';
import apiClient from '../../services/apiClient';

const UserManagement = ({ userData }) => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get('authenticate/admin/users/');
      const usersData = response.data.results || response.data;
      
      const formattedUsers = usersData.map(user => ({
        id: user.id,
        name: user.username || 'N/A',
        email: user.email || 'N/A',
        phone: user.phone || 'N/A',
        address: 'N/A',
        status: user.is_active ? 'active' : 'inactive',
        joinDate: user.date_joined ? new Date(user.date_joined).toLocaleDateString() : 'N/A',
        lastLogin: user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never',
        userType: user.user_type_display || user.user_type || 'N/A',
        isVerified: user.is_verified || false,
        isStaff: user.is_staff || false
      }));

      setUsers(formattedUsers);
      setFilteredUsers(formattedUsers);

    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to fetch users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch individual user details
  const fetchUserDetails = async (userId) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`authenticate/admin/users/${userId}/`);
      const userDetails = response.data || response.results;
      
      const formattedUser = {
        id: userDetails.id,
        name: userDetails.username || 'N/A',
        email: userDetails.email || 'N/A',
        phone: userDetails.phone || 'N/A',
        address: 'N/A',
        status: userDetails.is_active ? 'active' : 'inactive',
        joinDate: userDetails.date_joined ? new Date(userDetails.date_joined).toLocaleDateString() : 'N/A',
        lastLogin: userDetails.last_login ? new Date(userDetails.last_login).toLocaleDateString() : 'Never',
        userType: userDetails.user_type_display || userDetails.user_type || 'N/A',
        isVerified: userDetails.is_verified || false,
        isStaff: userDetails.is_staff || false,
        isSuperuser: userDetails.is_superuser || false,
        createdAt: userDetails.created_at ? new Date(userDetails.created_at).toLocaleDateString() : 'N/A',
        updatedAt: userDetails.updated_at ? new Date(userDetails.updated_at).toLocaleDateString() : 'N/A'
      };

      setSelectedUser(formattedUser);
      setShowUserDetails(true);
    } catch (error) {
      console.error('Error fetching user details:', error);
      setError('Failed to fetch user details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone.includes(searchTerm)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(user => user.status === filterStatus);
    }

    filtered.sort((a, b) => a.name.localeCompare(b.name));
    setFilteredUsers(filtered);
  }, [users, searchTerm, filterStatus]);

  const handleViewUser = (user) => {
    fetchUserDetails(user.id);
  };

  const handleUpdateUserStatus = async (userId, newStatus) => {
    try {
      setLoading(true);
      
      await apiClient.patch(`authenticate/admin/users/${userId}/`, {
        is_active: newStatus === 'active'
      });

      setUsers(users.map(user => 
        user.id === userId ? { ...user, status: newStatus } : user
      ));

      if (selectedUser && selectedUser.id === userId) {
        setSelectedUser({ ...selectedUser, status: newStatus });
      }

    } catch (error) {
      console.error('Error updating user status:', error);
      setError('Failed to update user status.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading && users.length === 0) {
    return (
      <div className="p-4 sm:p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 text-sm sm:text-base">Loading users...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">User Management</h1>
        <p className="text-gray-600 text-sm sm:text-base">Manage pilgrims and their activities on the platform</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 sm:mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          <span className="block pr-8 text-sm sm:text-base">{error}</span>
          <button
            className="absolute top-2 right-2 p-1"
            onClick={() => setError(null)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Total Users</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{users.length}</p>
            </div>
            <div className="bg-blue-100 p-2 sm:p-3 rounded-full">
              <User className="h-4 w-4 sm:h-6 sm:w-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Active Users</p>
              <p className="text-xl sm:text-2xl font-bold text-green-600">
                {users.filter(u => u.status === 'active').length}
              </p>
            </div>
            <div className="bg-green-100 p-2 sm:p-3 rounded-full">
              <UserCheck className="h-4 w-4 sm:h-6 sm:w-6 text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Inactive Users</p>
              <p className="text-xl sm:text-2xl font-bold text-red-600">
                {users.filter(u => u.status === 'inactive').length}
              </p>
            </div>
            <div className="bg-red-100 p-2 sm:p-3 rounded-full">
              <UserX className="h-4 w-4 sm:h-6 sm:w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm mb-4 sm:mb-6">
        <div className="flex flex-col space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 sm:py-3 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
            />
          </div>
          
          {/* Filter Toggle Button (Mobile) */}
          <div className="flex items-center justify-between lg:justify-start lg:space-x-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700"
            >
              <Filter className="h-4 w-4" />
              <span>Filters</span>
            </button>
            
            {/* Filter Dropdown (Desktop) */}
            <div className="hidden lg:block">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 text-black focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          
          {/* Mobile Filter Options */}
          {showFilters && (
            <div className="lg:hidden">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 text-black focus:ring-green-500 focus:border-transparent text-sm"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Users Table/Cards */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Address
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{user.name}</div>
                    <div className="text-sm text-gray-500">Joined: {user.joinDate}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center">
                      <Mail className="h-4 w-4 mr-1 text-gray-400" />
                      {user.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center">
                      <Phone className="h-4 w-4 mr-1 text-gray-400" />
                      {user.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center">
                      <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                      {user.address}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(user.status)}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewUser(user)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                        disabled={loading}
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleUpdateUserStatus(user.id, user.status === 'active' ? 'inactive' : 'active')}
                        className="text-orange-600 hover:text-orange-900 p-1 rounded hover:bg-orange-50"
                        disabled={loading}
                        title={user.status === 'active' ? 'Deactivate User' : 'Activate User'}
                      >
                        {user.status === 'active' ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredUsers.map((user) => (
            <div key={user.id} className="p-4 space-y-3">
              {/* User Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 truncate">{user.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">Joined: {user.joinDate}</p>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(user.status)}`}>
                    {user.status}
                  </span>
                </div>
              </div>
              
              {/* User Details */}
              <div className="space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Mail className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Phone className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0" />
                  <span>{user.phone}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0" />
                  <span className="truncate">{user.address}</span>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  onClick={() => handleViewUser(user)}
                  className="flex items-center space-x-1 text-blue-600 hover:text-blue-900 px-3 py-1 rounded hover:bg-blue-50 text-sm"
                  disabled={loading}
                >
                  <Eye className="h-4 w-4" />
                  <span>View</span>
                </button>
                <button
                  onClick={() => handleUpdateUserStatus(user.id, user.status === 'active' ? 'inactive' : 'active')}
                  className="flex items-center space-x-1 text-orange-600 hover:text-orange-900 px-3 py-1 rounded hover:bg-orange-50 text-sm"
                  disabled={loading}
                >
                  {user.status === 'active' ? (
                    <>
                      <UserX className="h-4 w-4" />
                      <span className="hidden sm:inline">Deactivate</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-4 w-4" />
                      <span className="hidden sm:inline">Activate</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredUsers.length === 0 && !loading && (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm sm:text-base">No users found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {showUserDetails && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-200">
              <h2 className="text-lg sm:text-2xl font-bold text-black">User Details</h2>
              <button
                onClick={() => setShowUserDetails(false)}
                className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 text-black">
              {/* Basic Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-3 sm:mb-4 text-base sm:text-lg">Basic Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">Name</p>
                    <p className="font-medium text-sm sm:text-base">{selectedUser.name}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">Email</p>
                    <p className="font-medium text-sm sm:text-base break-words">{selectedUser.email}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">Phone</p>
                    <p className="font-medium text-sm sm:text-base">{selectedUser.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">Address</p>
                    <p className="font-medium text-sm sm:text-base">{selectedUser.address}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">Status</p>
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedUser.status)}`}>
                      {selectedUser.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">User Type</p>
                    <p className="font-medium text-sm sm:text-base">{selectedUser.userType}</p>
                  </div>
                </div>
              </div>
              
              {/* Account Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-3 sm:mb-4 text-base sm:text-lg">Account Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">Join Date</p>
                    <p className="font-medium text-sm sm:text-base">{selectedUser.joinDate}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">Last Login</p>
                    <p className="font-medium text-sm sm:text-base">{selectedUser.lastLogin}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">Verified</p>
                    <p className={`font-medium text-sm sm:text-base ${selectedUser.isVerified ? 'text-green-600' : 'text-red-600'}`}>
                      {selectedUser.isVerified ? 'Yes' : 'No'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600">Staff</p>
                    <p className={`font-medium text-sm sm:text-base ${selectedUser.isStaff ? 'text-green-600' : 'text-red-600'}`}>
                      {selectedUser.isStaff ? 'Yes' : 'No'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Modal Footer */}
            <div className="border-t border-gray-200 p-4 sm:p-6 flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3">
              <button
                onClick={() => setShowUserDetails(false)}
                className="w-full sm:w-auto px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm sm:text-base"
              >
                Close
              </button>
              <button
                onClick={() => handleUpdateUserStatus(selectedUser.id, selectedUser.status === 'active' ? 'inactive' : 'active')}
                className={`w-full sm:w-auto px-4 py-2 text-white rounded-lg text-sm sm:text-base ${
                  selectedUser.status === 'active' 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-green-600 hover:bg-green-700'
                }`}
                disabled={loading}
              >
                {loading ? 'Updating...' : (selectedUser.status === 'active' ? 'Deactivate User' : 'Activate User')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-40">
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-2 text-xs sm:text-sm text-gray-600 text-center">Loading...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;