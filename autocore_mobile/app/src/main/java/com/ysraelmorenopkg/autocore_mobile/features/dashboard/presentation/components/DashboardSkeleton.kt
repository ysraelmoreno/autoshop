package com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.ysraelmorenopkg.autocore_mobile.components.Card
import com.ysraelmorenopkg.autocore_mobile.components.Skeleton
import com.ysraelmorenopkg.autocore_mobile.components.SkeletonText

@Composable
fun KpiCardSkeleton(modifier: Modifier = Modifier) {
    Card(modifier = modifier.padding(6.dp)) {
        Column(modifier = Modifier.padding(12.dp)) {
            SkeletonText(width = 100.dp, height = 12.dp)
            Spacer(modifier = Modifier.height(10.dp))
            SkeletonText(width = 60.dp, height = 24.dp)
            Spacer(modifier = Modifier.height(8.dp))
            SkeletonText(width = 80.dp, height = 12.dp)
        }
    }
}

@Composable
fun DashboardSkeleton(modifier: Modifier = Modifier) {
    Column(modifier = modifier) {
        Row(
            modifier = Modifier
                .padding(top = 10.dp, start = 10.dp, end = 10.dp)
                .fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
        ) {
            KpiCardSkeleton(modifier = Modifier.weight(1f))
            Spacer(modifier = Modifier.width(10.dp))
            KpiCardSkeleton(modifier = Modifier.weight(1f))
        }

        Row(
            modifier = Modifier
                .padding(top = 10.dp, start = 10.dp, end = 10.dp)
                .fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
        ) {
            KpiCardSkeleton(modifier = Modifier.weight(1f))
            Spacer(modifier = Modifier.width(10.dp))
            KpiCardSkeleton(modifier = Modifier.weight(1f))
        }

        Spacer(modifier = Modifier.height(6.dp))

        Card(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                SkeletonText(width = 180.dp, height = 14.dp)
                Spacer(modifier = Modifier.height(16.dp))
                Skeleton(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(200.dp),
                    shape = RoundedCornerShape(8.dp),
                )
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp),
        ) {
            SkeletonText(width = 120.dp, height = 14.dp)
            Spacer(modifier = Modifier.weight(1f))
            SkeletonText(width = 60.dp, height = 14.dp)
        }

        repeat(3) { i ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 4.dp),
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(modifier = Modifier.fillMaxWidth()) {
                        SkeletonText(width = 80.dp, height = 14.dp)
                        Spacer(modifier = Modifier.weight(1f))
                        Skeleton(modifier = Modifier.width(80.dp).height(22.dp))
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    SkeletonText(height = 13.dp)
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(modifier = Modifier.fillMaxWidth()) {
                        SkeletonText(width = 50.dp, height = 12.dp)
                        Spacer(modifier = Modifier.weight(1f))
                        SkeletonText(width = 70.dp, height = 14.dp)
                    }
                }
            }
        }
    }
}

@Preview(showBackground = true, backgroundColor = 0xFFFFFFFF)
@Composable
private fun DashboardSkeletonPreview() {
    DashboardSkeleton()
}
