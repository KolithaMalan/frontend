import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiUser,
  FiRefreshCw,
  FiFilter,
} from 'react-icons/fi';
import { usersAPI } from '../../../services/api';
import Loader from '../../common/Loader';
import EmptyState from '../../common/EmptyState';
import StatusBadge from '../../common/StatusBadge';
import UserForm from '../UserFormModal';
import ConfirmDialog from '../../common/ConfirmDialog';
import { formatDate, formatPhone } from '../../../utils/formatters';
import { getInitials } from '../../../utils/helpers';
import toast from 'react-hot-toast';

const UserManagementTab = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Modal states
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchUsers = useCallback(async (showLoader = true, page = 1) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      const params = {
        page,
        limit: pagination.limit,
        search: searchQuery || undefined,
        role: roleFilter || undefined,
      };

      const response = await usersAPI.getAll(params);
      setUsers(response.data.users);
      setPagination({
        page: response.data.currentPage,
        limit: pagination.limit,
        total: response.data.total,
        totalPages: response.data.totalPages,
      });
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery, roleFilter, pagination.limit]);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchUsers(true, 1);
    }, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery, roleFilter]);

  const handleRefresh = () => {
    fetchUsers(false, pagination.page);
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setShowUserForm(true);
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setShowUserForm(true);
  };

  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!selectedUser) return;

    setDeleteLoading(true);
    try {
      await usersAPI.delete(selectedUser._id);
      toast.success('User deleted successfully');
      setShowDeleteDialog(false);
      setSelectedUser(null);
      fetchUsers(false, pagination.page);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete user';
      toast.error(message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleFormSuccess = () => {
    fetchUsers(false, pagination.page);
  };

  const avatarTone = (role) =>
    ({ user: 'bg-blue-500', admin: 'bg-teal-500', project_manager: 'bg-primary-500' }[role] || 'bg-gray-400');

  if (loading) {
    return <Loader text="Loading users..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or email..."
              className="input pl-10 pr-4"
            />
          </div>

          <div className="relative sm:w-56">
            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none z-10" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="select pl-9"
              aria-label="Filter by role"
            >
              <option value="">All roles</option>
              <option value="user">Requestors</option>
              <option value="admin">Administrators</option>
              <option value="project_manager">Project Manager</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn btn-outline"
          >
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleCreateUser}
            className="btn btn-primary"
          >
            <FiPlus className="w-4 h-4" />
            Create User
          </button>
        </div>
      </div>

      {/* Users List */}
      {users.length > 0 ? (
        <div className="card card-flush">
          <div className="overflow-x-auto">
            <table className="table">
              <thead className="table-header">
                <tr>
                  <th>User</th>
                  <th>Contact</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {users.map((user) => (
                  <motion.tr
                    key={user._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="table-row-hover"
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full ${avatarTone(user.role)} flex items-center justify-center text-white font-semibold text-sm`}>
                          {getInitials(user.name)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{user.name}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-sm text-gray-900">{formatPhone(user.phone)}</p>
                    </td>
                    <td>
                      <StatusBadge status={user.role} type="role" showDot={false} />
                    </td>
                    <td>
                      <p className="text-sm text-gray-500">{formatDate(user.createdAt)}</p>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="btn btn-ghost btn-icon"
                          aria-label={`Edit ${user.name}`}
                          title="Edit"
                        >
                          <FiEdit2 className="w-4 h-4" />
                        </button>
                        {!user.isHardcoded && (
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className="btn btn-ghost btn-icon hover:!text-red-600"
                            aria-label={`Delete ${user.name}`}
                            title="Delete"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} users
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchUsers(false, pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="btn btn-outline btn-sm"
                >
                  Previous
                </button>
                <button
                  onClick={() => fetchUsers(false, pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="btn btn-outline btn-sm"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          <EmptyState
            icon={FiUser}
            title="No users found"
            description={searchQuery || roleFilter ? 'Try adjusting your filters' : 'Create your first user to get started'}
            actionLabel={!searchQuery && !roleFilter ? 'Create User' : undefined}
            onAction={handleCreateUser}
          />
        </div>
      )}

      {/* User Form Modal */}
      <UserForm
        user={selectedUser}
        isOpen={showUserForm}
        onClose={() => {
          setShowUserForm(false);
          setSelectedUser(null);
        }}
        onSuccess={handleFormSuccess}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedUser(null);
        }}
        onConfirm={confirmDelete}
        title="Delete User"
        message={`Are you sure you want to delete ${selectedUser?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        loading={deleteLoading}
      />
    </div>
  );
};

export default UserManagementTab;