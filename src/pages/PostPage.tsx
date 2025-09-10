import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  usePosts,
  useCreatePost,
  useUpdatePost,
  useDeletePost,
  // Removed unused usePostsByUser import
} from "../hooks/usePostQueries";
import { useUsers } from "../hooks/useUserQueries";
import { PostCard } from "../components/posts/PostCard";
import { PostForm } from "../components/posts/PostForm";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorMessage } from "../components/ErrorMessage";
import type { Post } from "../types/postTypes";
import { UserPostsModal } from "../components/posts/UserPostsModal";

const PostPage: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [userPostsModalOpen, setUserPostsModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [filterUserId, setFilterUserId] = useState<number | null>(null);

  const { data: posts, isLoading, error } = usePosts();
  const { data: users } = useUsers();
  const createPostMutation = useCreatePost();
  const updatePostMutation = useUpdatePost();
  const deletePostMutation = useDeletePost();

  // Create user lookup map for performance
  const userMap = useMemo(() => {
    if (!users) return {};
    return users.reduce((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {} as Record<number, any>);
  }, [users]);

  // Filter posts by user if filter is active
  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    if (filterUserId) {
      return posts.filter((post) => post.userId === filterUserId);
    }
    return posts;
  }, [posts, filterUserId]);

  // Get post statistics
  const postStats = useMemo(() => {
    if (!posts) return { total: 0, byUser: {} };

    const byUser = posts.reduce((acc, post) => {
      acc[post.userId] = (acc[post.userId] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    return {
      total: posts.length,
      byUser,
      uniqueUsers: Object.keys(byUser).length,
    };
  }, [posts]);

  const handleCreatePost = () => {
    setEditingPost(null);
    setIsFormOpen(true);
  };

  const handleEditPost = (post: Post) => {
    setEditingPost(post);
    setIsFormOpen(true);
  };

  const handleDeletePost = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      deletePostMutation.mutate(id);
    }
  };

  const handleViewUserPosts = (userId: number) => {
    setSelectedUserId(userId);
    setUserPostsModalOpen(true);
  };

  const handleFormSubmit = (postData: any) => {
    if (editingPost) {
      updatePostMutation.mutate(postData, {
        onSuccess: () => {
          setIsFormOpen(false);
          setEditingPost(null);
        },
      });
    } else {
      createPostMutation.mutate(postData, {
        onSuccess: () => {
          setIsFormOpen(false);
        },
      });
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingPost(null);
  };

  const clearUserFilter = () => {
    setFilterUserId(null);
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error.message} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                Post Management
              </h1>
              <p className="text-gray-600">Manage and explore user posts</p>
              {filterUserId && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-2"
                >
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                    Filtered by User #{filterUserId} (
                    {userMap[filterUserId]?.name})
                    <button
                      onClick={clearUserFilter}
                      className="ml-2 text-green-600 hover:text-green-800"
                    >
                      ×
                    </button>
                  </span>
                </motion.div>
              )}
            </div>
            <div className="flex space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCreatePost}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-shadow"
              >
                + Add New Post
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
        >
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700">Total Posts</h3>
            <p className="text-3xl font-bold text-green-600">
              {filteredPosts.length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700">Authors</h3>
            <p className="text-3xl font-bold text-blue-600">
              {filterUserId ? 1 : postStats.uniqueUsers}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700">Most Active</h3>
            <p className="text-3xl font-bold text-purple-600">
              #
              {Object.entries(postStats.byUser).sort(
                ([, a], [, b]) => (b as number) - (a as number)
              )[0]?.[0] || "N/A"}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700">Avg/User</h3>
            <p className="text-3xl font-bold text-orange-600">
              {postStats.uniqueUsers
                ? Math.round(postStats.total / postStats.uniqueUsers)
                : 0}
            </p>
          </div>
        </motion.div>

        {/* User Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-6"
        >
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">
              Filter by User
            </h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(postStats.byUser)
                .sort(([, a], [, b]) => (b as number) - (a as number))
                .map(([userId, count]) => (
                  <motion.button
                    key={userId}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setFilterUserId(Number(userId))}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      filterUserId === Number(userId)
                        ? "bg-green-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {userMap[Number(userId)]?.name || `User #${userId}`} (
                    {count})
                  </motion.button>
                ))}
            </div>
          </div>
        </motion.div>

        {/* Post List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Post List {filterUserId ? `- User #${filterUserId}` : ""}
          </h2>
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredPosts?.map((post, index) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onEdit={handleEditPost}
                  onDelete={handleDeletePost}
                  onViewUserPosts={handleViewUserPosts}
                  index={index}
                  userName={userMap[post.userId]?.name}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {filteredPosts.length === 0 && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <p className="text-gray-500 text-lg">No posts found.</p>
            </motion.div>
          )}
        </motion.div>

        {/* Post Form Modal */}
        <PostForm
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          onSubmit={handleFormSubmit}
          editingPost={editingPost}
          isLoading={
            createPostMutation.isPending || updatePostMutation.isPending
          }
        />

        {/* User Posts Modal */}
        <UserPostsModal
          isOpen={userPostsModalOpen}
          onClose={() => setUserPostsModalOpen(false)}
          userId={selectedUserId}
          onEditPost={handleEditPost}
          onDeletePost={handleDeletePost}
        />
      </div>
    </div>
  );
};

export default PostPage;
