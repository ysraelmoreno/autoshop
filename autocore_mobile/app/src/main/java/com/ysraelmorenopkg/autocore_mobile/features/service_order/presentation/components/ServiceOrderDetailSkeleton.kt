package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.ysraelmorenopkg.autocore_mobile.components.Card
import com.ysraelmorenopkg.autocore_mobile.components.Skeleton
import com.ysraelmorenopkg.autocore_mobile.components.SkeletonText

@Composable
fun ServiceOrderDetailSkeleton(modifier: Modifier = Modifier) {
    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    SkeletonText(width = 120.dp, height = 18.dp)
                    Skeleton(modifier = Modifier.width(80.dp).height(22.dp))
                }
                Spacer(modifier = Modifier.height(8.dp))
                SkeletonText(width = 180.dp, height = 12.dp)
            }
        }

        SkeletonInfoCard(rows = 5)
        SkeletonInfoCard(rows = 4)
        SkeletonInfoCard(rows = 3)
    }
}

@Composable
private fun SkeletonInfoCard(rows: Int, modifier: Modifier = Modifier) {
    Card(modifier = modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp)) {
            SkeletonText(width = 140.dp, height = 15.dp)
            Spacer(modifier = Modifier.height(12.dp))

            repeat(rows) { i ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    SkeletonText(width = 80.dp, height = 13.dp)
                    SkeletonText(width = 120.dp, height = 13.dp)
                }
                if (i < rows - 1) Spacer(modifier = Modifier.height(6.dp))
            }
        }
    }
}
