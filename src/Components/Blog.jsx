import React, { useState } from 'react';
import { Calendar, User, Clock, Heart, Share2, Search, BookOpen, Star, MapPin, ArrowRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const UmrahChaloBlog = () => {
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [likedPosts, setLikedPosts] = useState(new Set());

    const blogPosts = [
        {
            id: 1,
            title: "Complete Guide to First-Time Umrah: What Every Muslim Should Know",
            excerpt: "Discover the essential steps, spiritual preparations, and practical tips for your first sacred journey to the holy cities of Makkah and Madinah.",
            author: "Sheikh Abdullah Rahman",
            date: "2024-08-01",
            readTime: "8 min read",
            category: "Guidance",
            image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&auto=format&fit=crop",
            featured: true,
            likes: 248,
            comments: 42
        },
        {
            id: 2,
            title: "The Spiritual Significance of Tawaf: Circling the Sacred Kaaba",
            excerpt: "Understanding the profound meaning behind the seven circuits around the Kaaba and how this ritual connects us to our faith and history.",
            author: "Dr. Fatima Al-Zahra",
            date: "2024-07-28",
            readTime: "6 min read",
            category: "Spirituality",
            image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&auto=format&fit=crop",
            featured: false,
            likes: 186,
            comments: 28
        },
        {
            id: 3,
            title: "Duas and Supplications for Umrah: A Complete Collection",
            excerpt: "A comprehensive guide to the most important prayers and supplications to recite during your Umrah pilgrimage for maximum spiritual benefit.",
            author: "Imam Mohammad Hassan",
            date: "2024-07-25",
            readTime: "10 min read",
            category: "Prayers",
            image: "https://images.unsplash.com/photo-1564769662309-4b8a0c0b2ff8?w=800&auto=format&fit=crop",
            featured: false,
            likes: 312,
            comments: 67
        },
        {
            id: 4,
            title: "Best Time to Perform Umrah: Seasons, Weather, and Crowds",
            excerpt: "Learn about the optimal times to visit Makkah and Madinah, considering weather conditions, crowd levels, and special Islamic occasions.",
            author: "Travel Expert Aisha Khan",
            date: "2024-07-22",
            readTime: "7 min read",
            category: "Travel Tips",
            image: "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=800&auto=format&fit=crop",
            featured: false,
            likes: 159,
            comments: 34
        },
        {
            id: 5,
            title: "Health and Safety Tips for Umrah Pilgrims",
            excerpt: "Essential health precautions, vaccinations, and safety measures to ensure a safe and blessed pilgrimage experience.",
            author: "Dr. Omar Al-Rashid",
            date: "2024-07-20",
            readTime: "5 min read",
            category: "Health",
            image: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800&auto=format&fit=crop",
            featured: false,
            likes: 203,
            comments: 19
        },
        {
            id: 6,
            title: "The History of Masjid an-Nabawi: Walking in the Prophet's Footsteps",
            excerpt: "Explore the rich history and significance of the Prophet's Mosque in Madinah, and learn about the sacred places within its boundaries.",
            author: "Historian Dr. Yusuf Ibrahim",
            date: "2024-07-18",
            readTime: "9 min read",
            category: "History",
            image: "https://images.unsplash.com/photo-1539650116574-75c0c6d73a0e?w=800&auto=format&fit=crop",
            featured: false,
            likes: 275,
            comments: 51
        }
    ];

    const categories = ["All", "Guidance", "Spirituality", "Prayers", "Travel Tips", "Health", "History"];

    const toggleLike = (postId) => {
        const newLikedPosts = new Set(likedPosts);
        if (newLikedPosts.has(postId)) {
            newLikedPosts.delete(postId);
        } else {
            newLikedPosts.add(postId);
        }
        setLikedPosts(newLikedPosts);
    };

    const filteredPosts = selectedCategory === 'All'
        ? blogPosts
        : blogPosts.filter(post => post.category === selectedCategory);

    const featuredPost = blogPosts.find(post => post.featured);
    const regularPosts = blogPosts.filter(post => !post.featured);

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50">
            {/* Islamic Pattern Header */}
            <div className="relative bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-800 overflow-hidden">
                {/* Islamic Geometric Pattern Overlay */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Cpath d='M30 0l30 30-30 30L0 30 30 0zm0 10L10 30l20 20 20-20L30 10z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                        backgroundSize: '60px 60px'
                    }}></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-6 py-16">
                    {/* Hero Section */}
                    <div className="text-center text-white max-w-4xl mx-auto">
                        <div className="mb-6">
                            <p className="text-emerald-200 text-lg mb-2">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</p>
                            <p className="text-emerald-100 text-sm italic">In the name of Allah, the Most Gracious, the Most Merciful</p>
                        </div>
                        <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                            Your Journey to <span className="text-amber-300">Sacred Knowledge</span>
                        </h2>
                        <p className="text-xl text-emerald-100 mb-8 leading-relaxed">
                            Discover wisdom, guidance, and inspiration for your spiritual journey to the holy cities of Makkah and Madinah
                        </p>

                        {/* Search Bar */}
                        <div className="max-w-md mx-auto relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search articles..."
                                className="w-full text-white pl-12 pr-4 py-4 rounded-full text-gray-900 focus:outline-none focus:ring-4 focus:ring-emerald-300 shadow-lg"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-12">
                {/* Category Filter */}
                <div className="mb-12">
                    <div className="flex flex-wrap justify-center gap-4">
                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${selectedCategory === category
                                        ? 'bg-emerald-600 text-white shadow-lg transform scale-105'
                                        : 'bg-white text-emerald-600 hover:bg-emerald-50 shadow-md hover:shadow-lg'
                                    }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Featured Article */}
                {featuredPost && selectedCategory === 'All' && (
                    <div className="mb-16">
                        <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500">
                            <div className="grid lg:grid-cols-2 gap-0">
                                <div className="relative h-80 lg:h-auto">
                                    <img
                                        src={featuredPost.image}
                                        alt={featuredPost.title}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute top-6 left-6">
                                        <span className="bg-gradient-to-r from-amber-500 to-amber-600 text-black px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                                            FEATURED
                                        </span>
                                    </div>
                                </div>
                                <div className="p-8 lg:p-12 flex flex-col justify-center">
                                    <div className="mb-4">
                                        <span className="inline-block bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm font-semibold">
                                            {featuredPost.category}
                                        </span>
                                    </div>
                                    <h3 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4 leading-tight">
                                        {featuredPost.title}
                                    </h3>
                                    <p className="text-gray-600 text-lg mb-6 leading-relaxed">
                                        {featuredPost.excerpt}
                                    </p>
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center space-x-4 text-gray-500">
                                            <div className="flex items-center">
                                                <User className="w-4 h-4 mr-2" />
                                                <span className="text-sm">{featuredPost.author}</span>
                                            </div>
                                            <div className="flex items-center">
                                                <Calendar className="w-4 h-4 mr-2" />
                                                <span className="text-sm">{new Date(featuredPost.date).toLocaleDateString()}</span>
                                            </div>
                                            <div className="flex items-center">
                                                <Clock className="w-4 h-4 mr-2" />
                                                <span className="text-sm">{featuredPost.readTime}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Link to="/BlogReadArticle" className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center">
                                            Read Article
                                            <ArrowRight className="w-5 h-5 ml-2" />
                                        </Link>
                                        <div className="flex items-center space-x-4">
                                            <button
                                                onClick={() => toggleLike(featuredPost.id)}
                                                className={`flex items-center space-x-2 transition-colors ${likedPosts.has(featuredPost.id) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                                                    }`}
                                            >
                                                <Heart className={`w-5 h-5 ${likedPosts.has(featuredPost.id) ? 'fill-current' : ''}`} />
                                                <span className="text-sm">{featuredPost.likes}</span>
                                            </button>
                                            <button className="flex items-center space-x-2 text-gray-400 hover:text-emerald-600 transition-colors">
                                                <MessageCircle className="w-5 h-5" />
                                                <span className="text-sm">{featuredPost.comments}</span>
                                            </button>
                                            <button className="text-gray-400 hover:text-emerald-600 transition-colors">
                                                <Share2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Articles Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {(selectedCategory === 'All' ? regularPosts : filteredPosts).map((post) => (
                        <article key={post.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2">
                            <div className="relative">
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="w-full h-48 object-cover"
                                />
                                <div className="absolute top-4 left-4">
                                    <span className="bg-white/90 backdrop-blur-sm text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">
                                        {post.category}
                                    </span>
                                </div>
                            </div>

                            <div className="p-6">
                                <h3 className="text-xl font-bold text-gray-800 mb-3 leading-tight hover:text-emerald-600 cursor-pointer transition-colors">
                                    {post.title}
                                </h3>
                                <p className="text-gray-600 mb-4 leading-relaxed">
                                    {post.excerpt}
                                </p>

                                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                                    <div className="flex items-center">
                                        <User className="w-4 h-4 mr-2" />
                                        <span>{post.author}</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Clock className="w-4 h-4 mr-2" />
                                        <span>{post.readTime}</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <div className="flex items-center space-x-4">
                                        <button
                                            onClick={() => toggleLike(post.id)}
                                            className={`flex items-center space-x-2 transition-colors ${likedPosts.has(post.id) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                                                }`}
                                        >
                                            <Heart className={`w-4 h-4 ${likedPosts.has(post.id) ? 'fill-current' : ''}`} />
                                            <span className="text-sm">{post.likes}</span>
                                        </button>
                                        <button className="flex items-center space-x-2 text-gray-400 hover:text-emerald-600 transition-colors">
                                            <MessageCircle className="w-4 h-4" />
                                            <span className="text-sm">{post.comments}</span>
                                        </button>
                                    </div>

                                    <button className="text-emerald-600 hover:text-emerald-700 font-semibold transition-colors flex items-center">
                                        Read More
                                        <ArrowRight className="w-4 h-4 ml-1" />
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                {/* Newsletter Subscription */}
                <div className="mt-20 bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-3xl p-12 text-center text-white relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute inset-0" style={{
                            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Cpath d='M20 0l20 20-20 20L0 20 20 0zm0 7L7 20l13 13 13-13L20 7z'/%3E%3C/g%3E%3C/svg%3E")`,
                            backgroundSize: '40px 40px'
                        }}></div>
                    </div>
                    <div className="relative z-10">
                        <Star className="w-12 h-12 text-amber-300 mx-auto mb-6" />
                        <h3 className="text-3xl font-bold mb-4">Stay Connected with Umrah Chalo</h3>
                        <p className="text-emerald-100 text-lg mb-8 max-w-2xl mx-auto">
                            Subscribe to our newsletter and receive the latest articles, Umrah guides, and spiritual insights directly in your inbox.
                        </p>
                        <div className="max-w-md mx-auto flex gap-4">
                            <input
                                type="email"
                                placeholder="Enter your email address"
                                className="flex-1 px-6 py-4 rounded-full text-gray-800 focus:outline-none focus:ring-4 focus:ring-emerald-300"
                            />
                            <button className="bg-amber-500 hover:bg-amber-600 text-black px-8 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg">
                                Subscribe
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UmrahChaloBlog;