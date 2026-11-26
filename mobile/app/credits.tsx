import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { getCreditBalance, getCreditTransactions } from '@/utils/api';
import EmptyState from '@/components/EmptyState';

// CreditsScreen: Digital wallet showing learning credit balance and transaction history
export default function CreditsScreen() {
  const [balanceData, setBalanceData] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch current credit balance and transaction ledger from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [balRes, txRes] = await Promise.all([
          getCreditBalance(),
          getCreditTransactions(),
        ]);
        if (balRes.data?.success) setBalanceData(balRes.data);
        if (txRes.data?.success) setTransactions(txRes.data.transactions);
      } catch (e) {
        console.warn('Credits load error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Available Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <View style={styles.amountRow}>
            <Ionicons name="sparkles" size={28} color={colors.primary} />
            <Text style={styles.balanceValue}>{balanceData ? balanceData.credits : 5}</Text>
            <Text style={styles.creditsUnit}>Credits</Text>
          </View>

          <Text style={styles.balanceExplainer}>
            Sahyog learning credits are earned by teaching peers. Use them to request sessions from mentors!
          </Text>

          {/* Quick Metrics */}
          <View style={styles.statsMiniRow}>
            <View style={styles.miniStat}>
              <Text style={styles.miniStatNum}>{balanceData ? balanceData.sessionsTaught : 0}</Text>
              <Text style={styles.miniStatLabel}>Sessions Taught</Text>
            </View>
            <View style={styles.miniStatDivider} />
            <View style={styles.miniStat}>
              <Text style={styles.miniStatNum}>{balanceData ? balanceData.sessionsLearned : 0}</Text>
              <Text style={styles.miniStatLabel}>Sessions Learned</Text>
            </View>
          </View>
        </View>

        {/* Transaction History Header */}
        <Text style={styles.sectionHeader}>Credit Transactions</Text>

        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={transactions}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const isEarned = item.amount > 0;
              return (
                <View style={styles.txRow}>
                  <View style={[styles.txIcon, { backgroundColor: isEarned ? colors.successLight : '#FEE2E2' }]}>
                    <Ionicons
                      name={isEarned ? 'arrow-down' : 'arrow-up'}
                      size={16}
                      color={isEarned ? colors.success : colors.error}
                    />
                  </View>
                  <View style={styles.txInfo}>
                    <Text style={styles.txDesc}>{item.description}</Text>
                    <Text style={styles.txDate}>
                      {new Date(item.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                  <Text style={[styles.txAmount, { color: isEarned ? colors.success : colors.error }]}>
                    {isEarned ? `+${item.amount}` : item.amount}
                  </Text>
                </View>
              );
            }}
            ListEmptyComponent={
              <EmptyState
                icon="receipt-outline"
                title="No Transactions"
                description="Complete peer sessions to see your credit earnings and spends here."
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  balanceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 10,
  },
  balanceValue: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  creditsUnit: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 6,
  },
  balanceExplainer: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
  },
  statsMiniRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 14,
  },
  miniStat: {
    flex: 1,
    alignItems: 'center',
  },
  miniStatNum: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  miniStatLabel: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  miniStatDivider: {
    width: 1,
    backgroundColor: '#F3F4F6',
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginHorizontal: 20,
    marginBottom: 10,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  txIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txInfo: {
    marginLeft: 12,
    flex: 1,
  },
  txDesc: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  txDate: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 15,
    fontWeight: '700',
  },
});
