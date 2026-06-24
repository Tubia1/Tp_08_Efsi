import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import FeedPost from '../components/FeedPost';
import StoriesList from '../components/StoriesList';
import { fetchCatPosts } from '../services/catApi';
import colors from '../styles/colors';
import globalStyles from '../styles/globalStyles';

export default function HomeScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPosts() {
      const catPosts = await fetchCatPosts(12);
      setPosts(catPosts);
      setLoading(false);
    }

    loadPosts();
  }, []);

  function openPost(post) {
    navigation.navigate('PostDetail', { post });
  }

  if (loading) {
    return (
      <SafeAreaView style={globalStyles.safeArea}>
        <StatusBar style="dark" />
        <View style={globalStyles.centered}>
          <ActivityIndicator size="large" color={colors.textPrimary} />
          <Text style={styles.loadingText}>Cargando feed...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <StatusBar style="dark" />
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <FeedPost post={item} onOpenPost={openPost} />}
        ListHeaderComponent={<StoriesList />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 12,
    color: colors.textPrimary,
    fontSize: 15,
  },
});
